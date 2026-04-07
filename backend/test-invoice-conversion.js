#!/usr/bin/env node

/**
 * Script de test de conversion Devis -> Facture
 * À exécuter depuis le dossier backend
 * Usage: node test-invoice-conversion.js
 */

const dotenv = require('dotenv');
const { v4: uuidv4 } = require('uuid');

dotenv.config();

const QuoteService = require('./src/services/quote.service').default;
const { sequelize } = require('./src/config/database');
const { Quote, QuoteItem, Invoice, InvoiceItem, Customer, Tenant, User } = require('./src/models');

async function testConversion() {
  try {
    console.log('🚀 Démarrage du test de conversion Devis -> Facture\n');

    // Connexion à la BD
    await sequelize.authenticate();
    console.log('✅ Connexion à la base de données établie\n');

    // Récupérer une quote existante
    console.log('📋 Recherche d\'un devis...');
    const quote = await Quote.findOne({
      include: [
        { model: QuoteItem, as: 'quoteItems' },
        { model: Customer, as: 'customer' },
        { model: Tenant, as: 'tenant' }
      ]
    });

    if (!quote) {
      console.warn('⚠️  Aucun devis trouvé dans la base de données');
      console.log('Veuillez créer un devis d\'abord');
      process.exit(1);
    }

    console.log(`✅ Devis trouvé: ${quote.quoteNumber}\n`);
    console.log(`  - ID: ${quote.id}`);
    console.log(`  - Tenant: ${quote.tenantId}`);
    console.log(`  - Client: ${quote.customerId}`);
    console.log(`  - Montant TTC: ${quote.totalTTC}€`);
    console.log(`  - Articles: ${quote.quoteItems?.length || 0}\n`);

    // Récupérer un user pour la conversion
    const user = await User.findOne();
    if (!user) {
      console.warn('⚠️  Aucun utilisateur trouvé');
      process.exit(1);
    }

    console.log(`👤 Utilisateur: ${user.email}\n`);

    // Effectuer la conversion
    console.log('🔄 Exécution de la conversion...\n');
    const invoice = await QuoteService.convertToInvoice(
      quote.id,
      quote.tenantId,
      user.id
    );

    console.log('✅ Conversion réussie!\n');
    console.log(`  - ID Facture: ${invoice.id}`);
    console.log(`  - Numéro: ${invoice.invoiceNumber}`);
    console.log(`  - Statut: ${invoice.status}`);
    console.log(`  - Montant TTC: ${invoice.totalTTC}€\n`);

    // Vérifier les invoice items
    console.log('📦 Vérification des articles...');
    const invoiceItems = await InvoiceItem.findAll({
      where: { invoiceId: invoice.id }
    });

    console.log(`✅ ${invoiceItems.length} article(s) créé(s)\n`);
    invoiceItems.forEach((item, idx) => {
      console.log(`  ${idx + 1}. ${item.description}`);
      console.log(`     - Quantité: ${item.quantity} ${item.unit}`);
      console.log(`     - Prix HT: ${item.priceHT}€`);
      console.log(`     - TVA: ${item.vatRate}%`);
    });

    // Vérifier que la quote a été mise à jour
    console.log('\n📝 Vérification du devis...');
    const updatedQuote = await Quote.findOne({ where: { id: quote.id } });
    console.log(`✅ Devis mis à jour:`);
    console.log(`   - Statut: ${updatedQuote.status}`);
    console.log(`   - Lié à facture: ${updatedQuote.convertedToInvoiceId ? 'OUI' : 'NON'}`);

    console.log('\n✅ Test réussi!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Erreur lors de la conversion:', error.message);
    if (error.stack) {
      console.error('\n📄 Stack trace:');
      console.error(error.stack);
    }
    process.exit(1);
  }
}

testConversion();
