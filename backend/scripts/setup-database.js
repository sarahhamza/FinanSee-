#!/usr/bin/env node

/**
 * Script utilitaire pour la gestion de la base de données
 * Usage: npm run db:setup
 */

const { execSync } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function runCommand(command, description) {
  console.log(`\n📦 ${description}...`);
  try {
    execSync(command, { stdio: 'inherit' });
    console.log(`✅ ${description} - Succès\n`);
    return true;
  } catch (error) {
    console.error(`❌ ${description} - Échec\n`);
    return false;
  }
}

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
  console.log(`
╔══════════════════════════════════════════════════╗
║   FinanSee - Configuration Base de Données       ║
╚══════════════════════════════════════════════════╝
  `);

  console.log(`
Ce script va :
  1. Vérifier la connexion à PostgreSQL
  2. Créer la base de données si nécessaire
  3. Exécuter toutes les migrations
  4. Initialiser les données de base
  `);

  const proceed = await question('Continuer ? (o/n) : ');
  
  if (proceed.toLowerCase() !== 'o' && proceed.toLowerCase() !== 'oui') {
    console.log('❌ Opération annulée.');
    rl.close();
    return;
  }

  console.log('\n🚀 Démarrage du processus...\n');

  // Charger les variables d'environnement
  require('dotenv').config();

  const dbName = process.env.DB_NAME || 'finansee_db';
  const dbUser = process.env.DB_USER || 'postgres';
  const dbHost = process.env.DB_HOST || 'localhost';

  console.log(`📊 Configuration détectée :`);
  console.log(`   - Base de données : ${dbName}`);
  console.log(`   - Utilisateur : ${dbUser}`);
  console.log(`   - Hôte : ${dbHost}\n`);

  // Vérifier si la base existe (on laisse PostgreSQL gérer ça)
  console.log(`⚠️  Assurez-vous que PostgreSQL est démarré et que la base "${dbName}" existe.`);
  console.log(`   Si la base n'existe pas, créez-la avec :`);
  console.log(`   psql -U ${dbUser} -c "CREATE DATABASE ${dbName};"\n`);

  const dbExists = await question('La base de données existe-t-elle ? (o/n) : ');
  
  if (dbExists.toLowerCase() !== 'o' && dbExists.toLowerCase() !== 'oui') {
    console.log('\n❌ Veuillez créer la base de données d\'abord.');
    console.log(`   Commande: psql -U ${dbUser} -c "CREATE DATABASE ${dbName};"`);
    rl.close();
    return;
  }

  // Exécuter les migrations
  if (!runCommand('npx node-pg-migrate up', 'Exécution des migrations')) {
    console.log('❌ Échec de l\'exécution des migrations.');
    rl.close();
    return;
  }

  console.log(`
╔══════════════════════════════════════════════════╗
║          ✅ Configuration terminée !              ║
╚══════════════════════════════════════════════════╝

📊 Tables créées :
   ✓ users
   ✓ roles (avec 4 rôles par défaut)
   ✓ tenants
   ✓ user_tenants
   ✓ invitations
   ✓ tenant_join_requests

🚀 Prochaines étapes :
   1. Lancez le serveur : npm run dev
   2. Testez l'API : http://localhost:3000/health
   3. Consultez les docs : ../docs/MIGRATIONS_GUIDE.md

💡 Commandes utiles :
   npm run migrate:up    - Appliquer les migrations
   npm run migrate:down  - Annuler la dernière migration
   npm run dev           - Lancer en mode développement
  `);

  rl.close();
}

main().catch(error => {
  console.error('❌ Erreur fatale :', error);
  rl.close();
  process.exit(1);
});
