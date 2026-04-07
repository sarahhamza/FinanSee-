// services/duplicate-check.service.ts
// Appelé automatiquement après chaque création de facture

import axios from 'axios';
import { Invoice } from '../models/invoice.model';
import { InvoiceItem } from '../models/invoice-item.model';
import { InvoiceDuplicateAlert } from '../models/invoice-duplicate-alert.model';
import { Op } from 'sequelize';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8001';

// ── Convertir une Invoice Sequelize → format Python microservice ─────────────

function toMLFormat(invoice: any): object {
  const formatted = {
    id: invoice.id,
    tenantId: invoice.tenantId,
    customerId: invoice.customerId,
    invoiceNumber: invoice.invoiceNumber,
    currency: invoice.currency || 'EUR',
    totalHT: Number(invoice.totalHT) || 0,
    totalTTC: Number(invoice.totalTTC) || 0,
    amountPaid: Number(invoice.amountPaid || 0),
    notes: invoice.notes || '',
    createdAt: invoice.createdAt ? invoice.createdAt.toISOString() : new Date().toISOString(),
    invoiceItems: (invoice.invoiceItems || []).map((item: any) => ({
      id: item.id || '',
      description: String(item.description || ''),
      quantity: Number(item.quantity) || 0,
      unit: String(item.unit || 'unit'),
      priceHT: Number(item.priceHT) || 0,
      vatRate: Number(item.vatRate) || 20,
      totalHT: Number(item.totalHT) || 0,
    })),
  };

  console.log(`[DUPLICATE] 📦 toMLFormat output:`, JSON.stringify(formatted, null, 2));
  return formatted;
}

// ── Entraîner le modèle ML au démarrage du serveur ──────────────────────────

export async function fitModelOnStartup(): Promise<void> {
  try {
    console.log('[DUPLICATE] Entraînement du modèle ML sur les factures existantes...');

    const invoices = await Invoice.findAll({
      where: { status: { [Op.notIn]: ['cancelled'] } },
      include: [{ model: InvoiceItem, as: 'invoiceItems' }],
      limit: 1000, // les 1000 dernières factures suffisent
      order: [['createdAt', 'DESC']],
    });

    if (invoices.length === 0) {
      console.log('[DUPLICATE] Aucune facture en base — modèle sera entraîné à la première création');
      return;
    }

    const fitPayload = {
      invoices: invoices.map(toMLFormat),
    };

    console.log('[DUPLICATE] Envoi /fit avec payload:', JSON.stringify(fitPayload, null, 2));

    await axios.post(`${ML_SERVICE_URL}/fit`, fitPayload);

    console.log(`[DUPLICATE] Modèle entraîné sur ${invoices.length} factures`);
  } catch (err) {
    if (err instanceof Error) {
      console.error('[DUPLICATE] Erreur entraînement ML :', err.message);
      if ((err as any).response?.data) {
        console.error('[DUPLICATE] Erreur détail:', (err as any).response.data);
      }
    } else {
      console.error('[DUPLICATE] Erreur entraînement ML :', err);
    }
  }
}

// ── Vérification automatique après création d'une facture ───────────────────

export async function checkAfterCreate(newInvoice: any): Promise<void> {
  try {
    console.log(`\n============ [DUPLICATE] START checkAfterCreate ============`);
    console.log(`[DUPLICATE] 📋 Input: newInvoice.id=${newInvoice?.id}, newInvoice.tenantId=${newInvoice?.tenantId}, newInvoice.customerId=${newInvoice?.customerId}`);
    console.log(`[DUPLICATE] 📋 Items: ${newInvoice?.invoiceItems?.length || 0}`);

    if (!newInvoice || !newInvoice.tenantId || !newInvoice.customerId) {
      console.log(`[DUPLICATE] ⚠️ ABORT: Missing required fields`);
      return;
    }

    console.log(`[DUPLICATE] 📋 Vérification doublon pour facture ${newInvoice.id} (client: ${newInvoice.customerId})`);

    // 1. Récupérer les factures récentes du même client (48h)
    const since = new Date();
    since.setHours(since.getHours() - 48);

    console.log(`[DUPLICATE] 🔍 Recherche de candidats depuis: ${since.toISOString()}`);

    const candidates = await Invoice.findAll({
      where: {
        tenantId: newInvoice.tenantId,
        customerId: newInvoice.customerId,
        id: { [Op.ne]: newInvoice.id },
        status: { [Op.notIn]: ['cancelled'] },
        createdAt: { [Op.gte]: since },
      },
      include: [{ model: InvoiceItem, as: 'invoiceItems' }],
    });

    console.log(`[DUPLICATE] ✅ ${candidates.length} candidat(s) trouvé(s)`);

    if (candidates.length === 0) {
      console.log(`[DUPLICATE] ℹ️ Aucun candidat pour comparaison — fin`);
      return;
    }

    // 2. Appeler le microservice Python
    const checkPayload = {
      new_invoice: toMLFormat(newInvoice),
      candidates: candidates.map(toMLFormat),
      threshold: 60,
    };

    console.log('[DUPLICATE] 📤 Envoi /check avec payload:', JSON.stringify(checkPayload, null, 2));

    const response = await axios.post(`${ML_SERVICE_URL}/check`, checkPayload);

    const results = response.data.results;
    if (!results || results.length === 0) {
      console.log('[DUPLICATE] ℹ️ Aucun doublon détecté');
      return;
    }

    // 3. Sauvegarder les alertes en base PostgreSQL
    for (const result of results) {
      // Éviter les doublons d'alertes
      const existing = await InvoiceDuplicateAlert.findOne({
        where: {
          [Op.or]: [
            { originalInvoiceId: result.invoice_id_1, duplicateInvoiceId: result.invoice_id_2 },
            { originalInvoiceId: result.invoice_id_2, duplicateInvoiceId: result.invoice_id_1 },
          ],
          status: { [Op.ne]: 'false_positive' },
        },
      });
      if (existing) {
        console.log(`[DUPLICATE] ⏭️ Alerte existante, skip`);
        continue;
      }

      console.log(`[DUPLICATE] 💾 Création alerte: score=${result.ml_score}, level=${result.alert_level}`);

      await InvoiceDuplicateAlert.create({
        tenantId: newInvoice.tenantId,
        originalInvoiceId: result.invoice_id_2,  // le plus ancien
        duplicateInvoiceId: newInvoice.id,
        similarityScore: result.ml_score,
        timeDifferenceMinutes: Math.round(result.time_diff_minutes),
        matchedFields: result.matched_fields,
        alertLevel: result.alert_level,
        aiAnalysis: result.explanation
          ? `${result.explanation.summary} ${result.explanation.recommendation}`
          : `Similarité ML : ${result.ml_score}/100`,
        aiExplanation: result.explanation || {},
        status: 'pending',
      });

      console.log(
        `[DUPLICATE] 🚨 Alerte ${result.alert_level.toUpperCase()} — ` +
        `score: ${result.ml_score}/100 — ` +
        `écart: ${result.time_diff_minutes} min`
      );
    }

    // 4. Ré-entraîner le modèle avec la nouvelle facture
    console.log('[DUPLICATE] 🔄 Réentraînement du modèle ML...');
    await axios.post(`${ML_SERVICE_URL}/fit`, {
      invoices: [...candidates.map(toMLFormat), toMLFormat(newInvoice)],
    }).catch(() => {}); // non-bloquant

    console.log(`============ [DUPLICATE] END checkAfterCreate (SUCCESS) ============\n`);

  } catch (err) {
    // Ne jamais bloquer la création de facture
    console.error(`\n❌ [DUPLICATE] FATAL ERROR in checkAfterCreate:`, err);
    if (err instanceof Error) {
      console.error('[DUPLICATE] Message:', err.message);
      console.error('[DUPLICATE] Stack:', err.stack);
      if ((err as any).response?.data) {
        console.error('[DUPLICATE] Response data:', (err as any).response.data);
      }
    }
    console.log(`============ [DUPLICATE] END checkAfterCreate (ERROR) ============\n`);
  }
}

// ── Vérification AVANT création d'une facture ──────────────────────────────

export async function checkBeforeCreate(tempInvoice: any): Promise<{
  hasDuplicate: boolean;
  alert?: any;
}> {
  try {
    console.log(`\n============ [DUPLICATE] START checkBeforeCreate ============`);
    console.log(`[DUPLICATE] 📋 Input: tempInvoice.id=${tempInvoice?.id}, tenantId=${tempInvoice?.tenantId}`);

    if (!tempInvoice || !tempInvoice.tenantId || !tempInvoice.customerId) {
      console.log(`[DUPLICATE] ⚠️ ABORT: Missing required fields`);
      return { hasDuplicate: false };
    }

    console.log(`[DUPLICATE] 📋 Vérification doublon AVANT création (client: ${tempInvoice.customerId})`);

    // 1. Récupérer les factures récentes du même client (48h)
    const since = new Date();
    since.setHours(since.getHours() - 48);

    const candidates = await Invoice.findAll({
      where: {
        tenantId: tempInvoice.tenantId,
        customerId: tempInvoice.customerId,
        status: { [Op.notIn]: ['cancelled'] },
        createdAt: { [Op.gte]: since },
      },
      include: [{ model: InvoiceItem, as: 'invoiceItems' }],
    });

    console.log(`[DUPLICATE] ✅ ${candidates.length} candidat(s) trouvé(s)`);

    if (candidates.length === 0) {
      console.log(`[DUPLICATE] ℹ️ Aucun candidat — retour SAFE`);
      return { hasDuplicate: false };
    }

    // 2. Appeler le microservice Python
    const checkPayload = {
      new_invoice: toMLFormat(tempInvoice),
      candidates: candidates.map(toMLFormat),
      threshold: 70, // Seuil plus élevé AVANT création
    };

    console.log('[DUPLICATE] 📤 Envoi /check avec payload');

    const response = await axios.post(`${ML_SERVICE_URL}/check`, checkPayload);
    const results = response.data.results || [];

    if (results.length === 0) {
      console.log('[DUPLICATE] ℹ️ Aucun doublon avec seuil 70%');
      return { hasDuplicate: false };
    }

    // 3. Créer une alerte SANS créer la facture
    const bestMatch = results[0]; // Le résultat le plus pertinent
    console.log(`[DUPLICATE] 🚨 DOUBLON DÉTECTÉ - score: ${bestMatch.ml_score}`);

    const alert = await InvoiceDuplicateAlert.create({
      tenantId: tempInvoice.tenantId,
      originalInvoiceId: bestMatch.invoice_id_2, // le plus ancien
      duplicateInvoiceId: 'pending-' + Date.now(), // ID temporaire, sera mis à jour après acceptation
      similarityScore: bestMatch.ml_score,
      timeDifferenceMinutes: Math.round(bestMatch.time_diff_minutes),
      matchedFields: bestMatch.matched_fields,
      alertLevel: bestMatch.alert_level,
      aiAnalysis: bestMatch.explanation
        ? `${bestMatch.explanation.summary} ${bestMatch.explanation.recommendation}`
        : `Similarité ML : ${bestMatch.ml_score}/100`,
      aiExplanation: bestMatch.explanation || {},
      status: 'pending',
    });

    console.log(`============ [DUPLICATE] END checkBeforeCreate (DUPLICATE FOUND) ============\n`);

    return {
      hasDuplicate: true,
      alert: alert.toJSON(),
    };
  } catch (err) {
    console.error(`❌ [DUPLICATE] ERROR in checkBeforeCreate:`, err);
    // En cas d'erreur, on laisse passer (créer la facture normalement)
    return { hasDuplicate: false };
  }
}