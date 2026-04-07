"""
models/duplicate_detector.py

Modèle ML de détection de doublons de factures.
Technique : vectorisation TF-IDF des factures + similarité cosinus.
Pas besoin de GPU ni de données d'entraînement préalables — le modèle
s'adapte automatiquement à chaque nouveau batch de factures.
"""

import numpy as np
import joblib
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler
from dataclasses import dataclass
from typing import Optional

MODEL_PATH = "models/tfidf_vectorizer.joblib"


@dataclass
class InvoiceVector:
    invoice_id: str
    text_repr: str       # représentation textuelle de la facture
    numeric_features: np.ndarray  # montants, quantités, nb articles


@dataclass
class SimilarityResult:
    invoice_id_1: str
    invoice_id_2: str
    text_similarity: float      # score TF-IDF cosinus (0-1)
    numeric_similarity: float   # score numérique (0-1)
    combined_score: float       # score final pondéré (0-100)
    matched_fields: list[str]


class InvoiceDuplicateDetector:
    """
    Modèle ML hybride :
    - Couche 1 : TF-IDF sur la description textuelle des articles → similarité cosinus
    - Couche 2 : features numériques (montants, quantités) → distance euclidienne normalisée
    - Score final : combinaison pondérée des deux couches
    """

    def __init__(self):
        self.vectorizer = TfidfVectorizer(
            analyzer="word",
            ngram_range=(1, 2),       # unigrams + bigrams
            min_df=1,
            max_features=5000,
            sublinear_tf=True,        # log(tf) pour réduire l'impact des termes fréquents
        )
        self.scaler = MinMaxScaler()
        self._fitted = False

        # Poids des deux couches dans le score final
        self.TEXT_WEIGHT = 0.55
        self.NUMERIC_WEIGHT = 0.45

    # ── Sérialisation d'une facture en texte ────────────────────────────────

    @staticmethod
    def invoice_to_text(invoice: dict) -> str:
        """
        Convertit une facture en chaîne de texte pour le vectoriseur TF-IDF.
        On répète les champs importants pour augmenter leur poids.
        """
        parts = []

        # Client (répété 3x car très discriminant)
        customer = invoice.get("customerId", "")
        parts += [customer] * 3

        # Devise
        parts.append(invoice.get("currency", "EUR"))

        # Notes
        if invoice.get("notes"):
            parts.append(invoice["notes"])

        # Articles (répétés 2x)
        for item in invoice.get("invoiceItems", []):
            desc = item.get("description", "")
            unit = item.get("unit", "")
            line = f"{desc} {unit}"
            parts += [line] * 2

        return " ".join(parts).lower().strip()

    @staticmethod
    def invoice_to_numeric(invoice: dict) -> np.ndarray:
        """
        Extrait les features numériques d'une facture.
        """
        items = invoice.get("invoiceItems", [])
        total_qty = sum(float(i.get("quantity", 0)) for i in items)
        avg_price = (
            np.mean([float(i.get("priceHT", 0)) for i in items]) if items else 0.0
        )
        avg_vat = (
            np.mean([float(i.get("vatRate", 20)) for i in items]) if items else 20.0
        )

        return np.array([
            float(invoice.get("totalHT", 0)),
            float(invoice.get("totalTTC", 0)),
            float(invoice.get("amountPaid", 0)),
            float(len(items)),
            total_qty,
            avg_price,
            avg_vat,
        ], dtype=np.float64)

    # ── Entraînement (fit) du vectoriseur TF-IDF ────────────────────────────

    def fit(self, invoices: list[dict]) -> None:
        """
        Entraîne le vectoriseur TF-IDF sur un corpus de factures.
        À appeler au démarrage avec les factures existantes en base.
        """
        if not invoices:
            return

        texts = [self.invoice_to_text(inv) for inv in invoices]
        numerics = np.array([self.invoice_to_numeric(inv) for inv in invoices])

        self.vectorizer.fit(texts)

        # Entraîner le scaler sur les features numériques
        if len(numerics) > 1:
            self.scaler.fit(numerics)

        self._fitted = True
        joblib.dump(self.vectorizer, MODEL_PATH)
        print(f"[ML MODEL] Vectoriseur entraîné sur {len(invoices)} factures — vocabulaire : {len(self.vectorizer.vocabulary_)} termes")

    def load(self) -> bool:
        """Charge un vectoriseur préentraîné depuis le disque."""
        if os.path.exists(MODEL_PATH):
            self.vectorizer = joblib.load(MODEL_PATH)
            self._fitted = True
            print(f"[ML MODEL] Vectoriseur chargé depuis {MODEL_PATH}")
            return True
        return False

    # ── Scoring de similarité entre deux factures ───────────────────────────

    def score_pair(self, inv1: dict, inv2: dict) -> SimilarityResult:
        """
        Calcule le score de similarité ML entre deux factures.
        Retourne un SimilarityResult avec le score combiné (0-100).
        """
        text1 = self.invoice_to_text(inv1)
        text2 = self.invoice_to_text(inv2)

        # ── Couche 1 : similarité textuelle TF-IDF ──
        if self._fitted:
            try:
                vecs = self.vectorizer.transform([text1, text2])
                text_sim = float(cosine_similarity(vecs[0], vecs[1])[0][0])
            except Exception:
                text_sim = self._fallback_text_similarity(text1, text2)
        else:
            # Fallback : Jaccard sur les mots si le modèle n'est pas encore entraîné
            text_sim = self._fallback_text_similarity(text1, text2)

        # ── Couche 2 : similarité numérique ──
        num1 = self.invoice_to_numeric(inv1)
        num2 = self.invoice_to_numeric(inv2)
        numeric_sim = self._numeric_similarity(num1, num2)

        # ── Score combiné pondéré ──
        combined = (
            self.TEXT_WEIGHT * text_sim +
            self.NUMERIC_WEIGHT * numeric_sim
        ) * 100

        matched_fields = self._detect_matched_fields(inv1, inv2)

        return SimilarityResult(
            invoice_id_1=inv1.get("id", ""),
            invoice_id_2=inv2.get("id", ""),
            text_similarity=round(text_sim, 4),
            numeric_similarity=round(numeric_sim, 4),
            combined_score=round(combined, 2),
            matched_fields=matched_fields,
        )

    # ── Scoring par lot (batch) ──────────────────────────────────────────────

    def score_batch(
        self,
        new_invoice: dict,
        candidates: list[dict],
        threshold: float = 60.0,
    ) -> list[SimilarityResult]:
        """
        Compare une nouvelle facture contre une liste de candidats.
        Retourne uniquement les paires dont le score dépasse le seuil.
        Optimisé : une seule transformation TF-IDF pour tout le batch.
        """
        print(f"\n[ML MODEL] score_batch START: new_invoice={new_invoice.get('id', '?')[:8]}, candidates={len(candidates)}, threshold={threshold}")
        print(f"[ML MODEL] Model fitted? {self._fitted}")
        
        if not candidates:
            print("[ML MODEL] ℹ️ Aucun candidat — retour vide")
            return []

        all_invoices = [new_invoice] + candidates
        texts = [self.invoice_to_text(inv) for inv in all_invoices]
        
        print(f"[ML MODEL] Textes générés: {[t[:50] + '...' if len(t) > 50 else t for t in texts]}")

        if self._fitted:
            try:
                tfidf_matrix = self.vectorizer.transform(texts)
                # Similarités du premier vecteur (new_invoice) contre tous les autres
                sims = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:])[0]
                print(f"[ML MODEL] Similarités texte (TF-IDF): {[f'{s:.3f}' for s in sims]}")
            except Exception as e:
                print(f"[ML MODEL] ❌ TF-IDF failed: {e}")
                sims = [
                    self._fallback_text_similarity(texts[0], t) for t in texts[1:]
                ]
        else:
            print("[ML MODEL] Model not fitted, using fallback (Jaccard)")
            sims = [
                self._fallback_text_similarity(texts[0], t) for t in texts[1:]
            ]

        num_new = self.invoice_to_numeric(new_invoice)
        results = []

        for i, candidate in enumerate(candidates):
            text_sim = float(sims[i])
            num_cand = self.invoice_to_numeric(candidate)
            numeric_sim = self._numeric_similarity(num_new, num_cand)

            combined = (
                self.TEXT_WEIGHT * text_sim +
                self.NUMERIC_WEIGHT * numeric_sim
            ) * 100

            print(f"[ML MODEL] Paire {i}: text={text_sim:.3f}, numeric={numeric_sim:.3f}, combined={combined:.2f}")

            if combined >= threshold:
                result = SimilarityResult(
                    invoice_id_1=new_invoice.get("id", ""),
                    invoice_id_2=candidate.get("id", ""),
                    text_similarity=round(text_sim, 4),
                    numeric_similarity=round(numeric_sim, 4),
                    combined_score=round(combined, 2),
                    matched_fields=self._detect_matched_fields(new_invoice, candidate),
                )
                results.append(result)
                print(f"[ML MODEL] ✅ DOUBLON DÉTECTÉ: score={combined:.2f} >= {threshold}")
            else:
                print(f"[ML MODEL] ❌ Score inexistant: {combined:.2f} < {threshold}")

        print(f"[ML MODEL] score_batch END: {len(results)}/{len(candidates)} doublons")
        return sorted(results, key=lambda r: r.combined_score, reverse=True)

    # ── Helpers privés ───────────────────────────────────────────────────────

    @staticmethod
    def _fallback_text_similarity(text1: str, text2: str) -> float:
        """Similarité de Jaccard sur les tokens — fallback si TF-IDF pas dispo."""
        set1, set2 = set(text1.split()), set(text2.split())
        if not set1 and not set2:
            return 1.0
        if not set1 or not set2:
            return 0.0
        return len(set1 & set2) / len(set1 | set2)

    @staticmethod
    def _numeric_similarity(num1: np.ndarray, num2: np.ndarray) -> float:
        """
        Similarité numérique basée sur la distance euclidienne normalisée.
        Retourne 1.0 si identiques, ~0.0 si très différents.
        """
        max_vals = np.maximum(np.abs(num1), np.abs(num2))
        max_vals[max_vals == 0] = 1.0
        relative_diff = np.abs(num1 - num2) / max_vals
        return float(1.0 - np.mean(np.clip(relative_diff, 0, 1)))

    @staticmethod
    def _detect_matched_fields(inv1: dict, inv2: dict) -> list[str]:
        matched = []
        if inv1.get("customerId") == inv2.get("customerId"):
            matched.append("client")
        if abs(float(inv1.get("totalTTC", 0)) - float(inv2.get("totalTTC", 0))) < 0.01:
            matched.append("montant_TTC")
        if abs(float(inv1.get("totalHT", 0)) - float(inv2.get("totalHT", 0))) < 0.01:
            matched.append("montant_HT")
        if inv1.get("currency") == inv2.get("currency"):
            matched.append("devise")
        if inv1.get("notes") and inv1.get("notes") == inv2.get("notes"):
            matched.append("notes")

        items1 = inv1.get("invoiceItems", [])
        items2 = inv2.get("invoiceItems", [])
        if len(items1) == len(items2) and len(items1) > 0:
            matched.append("nombre_articles")
            if all(
                any(
                    a.get("description") == b.get("description") and
                    abs(float(a.get("quantity", 0)) - float(b.get("quantity", 0))) < 0.01 and
                    abs(float(a.get("priceHT", 0)) - float(b.get("priceHT", 0))) < 0.01
                    for b in items2
                )
                for a in items1
            ):
                matched.append("articles_identiques")
        return matched