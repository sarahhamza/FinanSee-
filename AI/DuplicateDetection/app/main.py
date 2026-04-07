"""
app/main.py

Microservice FastAPI de détection de doublons de factures.
100% gratuit — ML local uniquement (TF-IDF + similarité cosinus).
Aucune API externe, aucune clé requise.

Lancer : uvicorn app.main:app --port 8001 --reload
Docs   : http://localhost:8001/docs
"""

import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

from models.duplicate_detector import InvoiceDuplicateDetector, SimilarityResult

app = FastAPI(
    title="Invoice Duplicate Detector",
    description="Détection de doublons de factures — ML local, 100% gratuit, aucune API",
    version="2.0.0",
)

detector = InvoiceDuplicateDetector()


# ── Schémas ───────────────────────────────────────────────────────────────────

class InvoiceItemSchema(BaseModel):
    id: Optional[str] = None
    description: str
    quantity: float = 0.0
    unit: str = "unit"
    priceHT: float = 0.0
    vatRate: float = 20.0
    totalHT: float = 0.0


class InvoiceSchema(BaseModel):
    id: str
    tenantId: str
    customerId: str
    invoiceNumber: str
    currency: str = "EUR"
    totalHT: float = 0.0
    totalTTC: float = 0.0
    amountPaid: float = 0.0
    notes: Optional[str] = ""
    createdAt: Optional[str] = None
    invoiceItems: list[InvoiceItemSchema] = []


class FitRequest(BaseModel):
    invoices: list[InvoiceSchema]


class CheckRequest(BaseModel):
    new_invoice: InvoiceSchema
    candidates: list[InvoiceSchema]
    threshold: float = Field(default=60.0, ge=0, le=100)


# ── Helpers ───────────────────────────────────────────────────────────────────

def get_alert_level(time_diff_minutes: float, score: float) -> str:
    if time_diff_minutes <= 15   and score >= 90: return "critical"
    if time_diff_minutes <= 60   and score >= 80: return "high"
    if time_diff_minutes <= 1440 and score >= 70: return "medium"
    return "low"


def compute_time_diff(inv1: dict, inv2: dict) -> float:
    try:
        t1 = datetime.fromisoformat(inv1.get("createdAt") or datetime.utcnow().isoformat())
        t2 = datetime.fromisoformat(inv2.get("createdAt") or datetime.utcnow().isoformat())
        return abs((t1 - t2).total_seconds()) / 60
    except Exception:
        return 0.0


def generate_explanation(inv1, inv2, score, text_sim, num_sim, matched_fields, tdiff) -> dict:
    field_labels = {
        "client":             "Même client",
        "montant_TTC":        f"Même montant TTC ({inv1.get('totalTTC')} {inv1.get('currency','EUR')})",
        "montant_HT":         f"Même montant HT ({inv1.get('totalHT')} {inv1.get('currency','EUR')})",
        "devise":             "Même devise",
        "notes":              "Notes identiques",
        "nombre_articles":    "Même nombre d'articles",
        "articles_identiques":"Articles identiques (description, quantité, prix)",
    }

    if score >= 90 and tdiff <= 15:
        risk, risk_reason = "CRITIQUE", f"Factures quasi-identiques créées à {tdiff:.0f} min d'intervalle."
        recommendation = f"Annuler immédiatement {inv2.get('invoiceNumber')} si doublon confirmé."
    elif score >= 80 and tdiff <= 60:
        risk, risk_reason = "ÉLEVÉ", f"Forte similarité ({score:.0f}/100) — écart de {tdiff:.0f} min."
        recommendation = "Comparer manuellement et contacter le créateur avant validation."
    elif score >= 70:
        risk, risk_reason = "MOYEN", f"Similarité significative ({score:.0f}/100) sur plusieurs champs."
        recommendation = "Vérifier si ces factures correspondent à des commandes distinctes."
    else:
        risk, risk_reason = "FAIBLE", f"Similarité partielle ({score:.0f}/100)."
        recommendation = "Surveillance recommandée, probablement pas un doublon."

    differences = []
    if inv1.get("invoiceNumber") != inv2.get("invoiceNumber"):
        differences.append(f"Numéros différents : {inv1.get('invoiceNumber')} vs {inv2.get('invoiceNumber')}")
    if abs(float(inv1.get("totalTTC", 0)) - float(inv2.get("totalTTC", 0))) > 0.01:
        differences.append(f"Montants TTC différents : {inv1.get('totalTTC')} vs {inv2.get('totalTTC')}")
    if not differences:
        differences.append("Aucune différence significative")

    return {
        "summary":        f"{inv2.get('invoiceNumber')} ressemble à {inv1.get('invoiceNumber')} à {score:.0f}% ({tdiff:.0f} min d'intervalle).",
        "risk_level":     risk,
        "risk_reason":    risk_reason,
        "similarities":   [field_labels.get(f, f) for f in matched_fields],
        "differences":    differences,
        "recommendation": recommendation,
        "scores": {
            "global":    f"{score:.1f}/100",
            "textuel":   f"{text_sim * 100:.1f}%",
            "numerique": f"{num_sim * 100:.1f}%",
        },
    }


def build_result(r: SimilarityResult, new_inv: dict, candidate: dict) -> dict:
    tdiff = compute_time_diff(new_inv, candidate)
    return {
        "invoice_id_1":       r.invoice_id_1,
        "invoice_id_2":       r.invoice_id_2,
        "ml_score":           r.combined_score,
        "text_similarity":    r.text_similarity,
        "numeric_similarity": r.numeric_similarity,
        "matched_fields":     r.matched_fields,
        "time_diff_minutes":  round(tdiff, 1),
        "alert_level":        get_alert_level(tdiff, r.combined_score),
        "explanation":        generate_explanation(
                                  candidate, new_inv,
                                  r.combined_score, r.text_similarity,
                                  r.numeric_similarity, r.matched_fields, tdiff,
                              ),
    }


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "model_fitted": detector._fitted, "mode": "ML only — no external API"}


@app.post("/fit")
def fit_model(req: FitRequest):
    """Entraîne le modèle TF-IDF sur vos factures existantes."""
    if not req.invoices:
        print("[API /fit] ❌ Aucune facture fournie")
        raise HTTPException(status_code=400, detail="Aucune facture fournie")
    
    print(f"[API /fit] 📚 Entraînement sur {len(req.invoices)} factures")
    invoices_data = [inv.model_dump() for inv in req.invoices]
    print(f"[API /fit] 📦 Factures: {[inv.get('invoiceNumber', '?') for inv in invoices_data[:3]]}...")
    
    detector.fit(invoices_data)
    
    return {
        "status": "trained",
        "invoice_count": len(req.invoices),
        "vocabulary_size": len(detector.vectorizer.vocabulary_) if detector._fitted else 0,
    }


@app.post("/check")
def check_duplicates(req: CheckRequest):
    """Vérifie si new_invoice est un doublon parmi les candidates."""
    print(f"\n[API /check] 🔍 Reçu: new_invoice={req.new_invoice.id}, candidates={len(req.candidates)}, threshold={req.threshold}")
    
    new_inv   = req.new_invoice.model_dump()
    candidates = {c.id: c.model_dump() for c in req.candidates}
    
    print(f"[API /check] 📊 new_invoice items: {len(new_inv.get('invoiceItems', []))}")
    print(f"[API /check] 📊 candidates have items: {[len(c.get('invoiceItems', [])) for c in candidates.values()]}")
    
    results   = detector.score_batch(new_inv, list(candidates.values()), threshold=req.threshold)
    
    print(f"[API /check] ✅ Doublons trouvés: {len(results)} (seuil={req.threshold})")
    for r in results:
        print(f"[API /check]   - {r.invoice_id_1[:8]}... vs {r.invoice_id_2[:8]}... score={r.combined_score}")
    
    return {
        "new_invoice_id":     req.new_invoice.id,
        "candidates_checked": len(candidates),
        "duplicates_found":   len(results),
        "results": [
            build_result(r, new_inv, candidates[r.invoice_id_2])
            for r in results if r.invoice_id_2 in candidates
        ],
    }


# ── Startup ───────────────────────────────────────────────────────────────────

@app.on_event("startup")
def startup():
    os.makedirs("models", exist_ok=True)
    if detector.load():
        print("[STARTUP] Modèle ML chargé — prêt")
    else:
        print("[STARTUP] Aucun modèle — appelez POST /fit pour entraîner")