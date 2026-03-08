#!/usr/bin/env node

/**
 * Script rapide pour nettoyer la base et redémarrer en mode sync()
 */

const { Client } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

async function quickReset() {
  console.log(`
🔄 Nettoyage rapide de la base de données...
  `);

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'finansee_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  });

  try {
    await client.connect();
    
    // Supprimer tous les types et tables
    await client.query(`
      DROP TABLE IF EXISTS tenant_join_requests CASCADE;
      DROP TABLE IF EXISTS invitations CASCADE;
      DROP TABLE IF EXISTS user_tenants CASCADE;
      DROP TABLE IF EXISTS tenants CASCADE;
      DROP TABLE IF EXISTS roles CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
      DROP TYPE IF EXISTS join_request_status CASCADE;
      DROP TYPE IF EXISTS invitation_status CASCADE;
      DROP TYPE IF EXISTS enum_invitations_status CASCADE;
      DROP TYPE IF EXISTS enum_tenant_join_requests_status CASCADE;
      DROP TABLE IF EXISTS pgmigrations CASCADE;
    `);

    console.log('✅ Base de données nettoyée\n');
    console.log('🚀 Vous pouvez maintenant lancer : npm run dev\n');

  } catch (error) {
    console.error('❌ Erreur :', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

quickReset();
