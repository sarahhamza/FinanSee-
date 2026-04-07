"""
app/explainer.py

Explication gratuite basée sur des règles — aucune API externe.
Génère une analyse lisible pour le comptable à partir du score ML.
"""

def explain_duplicate(
    inv1: dict,
    inv2: dict,
    ml_score: float,
    text_similarity: float,
    numeric_similarity: float,
    matched_fields: list[str],
    time_diff_minutes: float,
) -> dict:

    # ── Niveau de risque ──────────────────────────────────────────────────────
    if ml_score >= 90 and time_diff_minutes <= 15:
        risk = "CRITIQUE"
        risk_reason = f"Factures quasi-identiques créées à seulement {time_diff_minutes:.0f} minute(s) d'intervalle."
    elif ml_score >= 80 and time_diff_minutes <= 60:
        risk = "ÉLEVÉ"
        risk_reason = f"Forte similarité ({ml_score:.0f}/100) avec un écart de {time_diff_minutes:.0f} minutes."
    elif ml_score >= 70:
        risk = "MOYEN"
        risk_reason = f"Similarité significative ({ml_score:.0f}/100) détectée sur plusieurs champs."
    else:
        risk = "FAIBLE"
        risk_reason = f"Similarité partielle ({ml_score:.0f}/100) — vérification recommandée."

    # ── Résumé ────────────────────────────────────────────────────────────────
    summary = (
        f"La facture {inv2.get('invoiceNumber')} ressemble à {inv1.get('invoiceNumber')} "
        f"à {ml_score:.0f}% (créées à {time_diff_minutes:.0f} min d'intervalle)."
    )

    # ── Similarités clés ──────────────────────────────────────────────────────
    field_labels = {
        "client":             "Même client",
        "montant_TTC":        f"Même montant TTC ({inv1.get('totalTTC')} {inv1.get('currency', 'EUR')})",
        "montant_HT":         f"Même montant HT ({inv1.get('totalHT')} {inv1.get('currency', 'EUR')})",
        "devise":             "Même devise",
        "notes":              "Notes identiques",
        "nombre_articles":    "Même nombre d'articles",
        "articles_identiques":"Articles entièrement identiques (description, quantité, prix)",
    }
    key_similarities = [field_labels.get(f, f) for f in matched_fields]

    # ── Différences ───────────────────────────────────────────────────────────
    differences = []
    if inv1.get("invoiceNumber") != inv2.get("invoiceNumber"):
        differences.append(f"Numéros différents : {inv1.get('invoiceNumber')} vs {inv2.get('invoiceNumber')}")
    if abs(float(inv1.get("totalTTC", 0)) - float(inv2.get("totalTTC", 0))) > 0.01:
        differences.append(f"Montants TTC différents : {inv1.get('totalTTC')} vs {inv2.get('totalTTC')}")
    if not differences:
        differences.append("Aucune différence significative détectée")

    # ── Recommandation ────────────────────────────────────────────────────────
    if ml_score >= 90:
        recommendation = f"Annuler ou supprimer immédiatement la facture {inv2.get('invoiceNumber')} si elle est en doublon."
    elif ml_score >= 75:
        recommendation = "Comparer les deux factures manuellement et contacter le créateur avant validation."
    else:
        recommendation = "Vérifier si ces deux factures correspondent à des commandes distinctes."

    return {
        "summary": summary,
        "risk_level": risk,
        "risk_level_reason": risk_reason,
        "key_similarities": key_similarities,
        "key_differences": differences,
        "recommendation": recommendation,
        "scores": {
            "global": f"{ml_score:.1f}/100",
            "textuel": f"{text_similarity * 100:.1f}%",
            "numerique": f"{numeric_similarity * 100:.1f}%",
        }
    }
