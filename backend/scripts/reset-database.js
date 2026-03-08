#!/usr/bin/env node

/**
 * Script pour réinitialiser complètement la base de données
 * ATTENTION : Supprime toutes les données !
 */

const { Client } = require('pg');
const readline = require('readline');
const dotenv = require('dotenv');

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function resetDatabase() {
  console.log(`
╔══════════════════════════════════════════════════╗
║   ⚠️  RÉINITIALISATION DE LA BASE DE DONNÉES    ║
╚══════════════════════════════════════════════════╝

ATTENTION : Cette opération va :
  ❌ Supprimer TOUTES les tables
  ❌ Supprimer TOUTES les données
  ❌ Supprimer la table de tracking des migrations

Base de données : ${process.env.DB_NAME || 'finansee_db'}
  `);

  const confirm1 = await question('Êtes-vous ABSOLUMENT sûr ? (tapez "OUI" en majuscules) : ');
  
  if (confirm1 !== 'OUI') {
    console.log('❌ Opération annulée.');
    rl.close();
    return;
  }

  const confirm2 = await question('Dernière confirmation - tapez le nom de la base de données : ');
  const dbName = process.env.DB_NAME || 'finansee_db';
  
  if (confirm2 !== dbName) {
    console.log('❌ Le nom de la base ne correspond pas. Opération annulée.');
    rl.close();
    return;
  }

  console.log('\n🔥 Suppression en cours...\n');

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'finansee_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  });

  try {
    await client.connect();
    console.log('✅ Connecté à PostgreSQL\n');

    // Supprimer les tables dans l'ordre
    const dropStatements = [
      'DROP TABLE IF EXISTS tenant_join_requests CASCADE',
      'DROP TABLE IF EXISTS invitations CASCADE',
      'DROP TABLE IF EXISTS user_tenants CASCADE',
      'DROP TABLE IF EXISTS tenants CASCADE',
      'DROP TABLE IF EXISTS roles CASCADE',
      'DROP TABLE IF EXISTS users CASCADE',
      'DROP TYPE IF EXISTS join_request_status CASCADE',
      'DROP TYPE IF EXISTS invitation_status CASCADE',
      'DROP TYPE IF EXISTS enum_invitations_status CASCADE',
      'DROP TYPE IF EXISTS enum_tenant_join_requests_status CASCADE',
      'DROP TABLE IF EXISTS pgmigrations CASCADE'
    ];

    for (const sql of dropStatements) {
      await client.query(sql);
      console.log(`✅ ${sql}`);
    }

    // Vérifier les tables restantes
    const result = await client.query(`
      SELECT tablename FROM pg_tables 
      WHERE schemaname = 'public' 
      ORDER BY tablename
    `);

    console.log('\n📊 Tables restantes dans la base :');
    if (result.rows.length === 0) {
      console.log('   (aucune - base de données vide)');
    } else {
      result.rows.forEach(row => {
        console.log(`   - ${row.tablename}`);
      });
    }

    console.log(`
╔══════════════════════════════════════════════════╗
║          ✅ Base de données réinitialisée        ║
╚══════════════════════════════════════════════════╝

🚀 Prochaines étapes :
   1. Lancer les migrations : npm run migrate:up
   2. Démarrer le serveur : npm run dev

💡 La base est maintenant vide et prête pour les migrations.
    `);

  } catch (error) {
    console.error('❌ Erreur lors de la réinitialisation :', error.message);
    process.exit(1);
  } finally {
    await client.end();
    rl.close();
  }
}

resetDatabase();
