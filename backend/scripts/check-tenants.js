/**
 * Diagnostic script to check tenants and SIRET data
 * Run: node scripts/check-tenants.js
 */

const { sequelize, Tenant, UserTenant, User, Role } = require('../src/models');

async function checkTenants() {
  try {
    await sequelize.authenticate();
    console.log('✓ Connected to database\n');

    // Get all tenants
    console.log('=== ALL TENANTS ===');
    const tenants = await Tenant.findAll({
      attributes: ['id', 'name', 'siret', 'address', 'email'],
      raw: true,
    });

    if (tenants.length === 0) {
      console.log('❌ No tenants found in database');
    } else {
      console.log(`Found ${tenants.length} tenant(s):\n`);
      tenants.forEach((t, i) => {
        console.log(`${i + 1}. Name: ${t.name}`);
        console.log(`   ID: ${t.id}`);
        console.log(`   SIRET: ${t.siret || 'NOT SET'}`);
        console.log(`   Address: ${t.address || 'NOT SET'}`);
        console.log(`   Email: ${t.email || 'NOT SET'}`);
        console.log('');
      });
    }

    // Check for Business Owners
    console.log('=== BUSINESS OWNERS ===');
    const businessOwnerRole = await Role.findOne({
      where: { name: 'Business Owner' },
      raw: true,
    });

    if (!businessOwnerRole) {
      console.log('❌ Business Owner role not found');
    } else {
      const owners = await UserTenant.findAll({
        where: { roleId: businessOwnerRole.id },
        include: [
          { model: User, as: 'user', attributes: ['firstName', 'lastName', 'email'] },
          { model: Tenant, as: 'tenant', attributes: ['name', 'siret'] },
        ],
      });

      if (owners.length === 0) {
        console.log('❌ No Business Owners assigned');
      } else {
        console.log(`Found ${owners.length} Business Owner(s):\n`);
        owners.forEach((o, i) => {
          console.log(`${i + 1}. Tenant: ${o.tenant?.name}`);
          console.log(`   SIRET: ${o.tenant?.siret || 'NOT SET'}`);
          console.log(`   Owner: ${o.user?.firstName} ${o.user?.lastName}`);
          console.log(`   Email: ${o.user?.email}`);
          console.log('');
        });
      }
    }

    console.log('=== SEARCH TEST ===');
    // Test search with first tenant's SIRET
    if (tenants.length > 0 && tenants[0].siret) {
      const testSiret = tenants[0].siret.replace(/\s/g, '');
      console.log(`Testing search with SIRET: ${testSiret}`);

      const found = await Tenant.findOne({
        where: { siret: testSiret },
        attributes: ['id', 'name', 'siret'],
      });

      if (found) {
        console.log(`✓ Found tenant: ${found.name}`);
      } else {
        console.log('❌ Tenant not found with direct search');
      }
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\nStack:', error.stack);
    process.exit(1);
  }
}

checkTenants();
