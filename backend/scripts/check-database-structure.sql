-- Script de vérification et correction de la structure de base de données
-- À exécuter dans pgAdmin ou psql

-- 1. Vérifier si la table invoices existe
SELECT EXISTS (
   SELECT FROM information_schema.tables 
   WHERE table_name = 'invoices'
) as invoices_table_exists;

-- 2. Vérifier les colonnes de la table invoices
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'invoices'
ORDER BY ordinal_position;

-- 3. Vérifier les colonnes de la table quotes
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'quotes'
ORDER BY ordinal_position;

-- 4. Vérifier si la colonne convertedToInvoiceId existe dans quotes
SELECT EXISTS (
   SELECT FROM information_schema.columns 
   WHERE table_name = 'quotes' AND column_name = 'convertedToInvoiceId'
) as converted_to_invoice_id_exists;

-- 5. Vérifier la table invoice_items
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'invoice_items'
ORDER BY ordinal_position;

-- 6. Vérifier les contraintes de foreign key pour invoices
SELECT constraint_name, table_name, column_name, foreign_table_name, foreign_column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
  ON tc.constraint_name = kcu.constraint_name
WHERE constraint_type = 'FOREIGN KEY' AND table_name = 'invoices';

-- 7. Compter les enregistrements
SELECT 'quotes' as table_name, COUNT(*) as count FROM quotes
UNION ALL
SELECT 'invoices' as table_name, COUNT(*) as count FROM invoices
UNION ALL
SELECT 'invoice_items' as table_name, COUNT(*) as count FROM invoice_items;

-- 8. Voir les devis récents
SELECT id, "quoteNumber", status, "convertedToInvoiceId", "createdAt"
FROM quotes
ORDER BY "createdAt" DESC
LIMIT 10;

-- 9. Voir les factures récentes
SELECT id, "invoiceNumber", "quoteId", status, "createdAt"
FROM invoices
ORDER BY "createdAt" DESC
LIMIT 10;

-- 10. Voir les articles de facture récents
SELECT id, "invoiceId", description, quantity, "priceHT", "totalHT"
FROM invoice_items
ORDER BY "createdAt" DESC
LIMIT 10;
