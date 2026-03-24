/**
 * Clean up soft-deleted UserTenant records that may be blocking join requests
 * Run: node scripts/cleanup-deleted-memberships.js
 */

const { sequelize, UserTenant } = require('../src/models');

async function cleanupDeletedMemberships() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database');

    // Find all soft-deleted memberships
    const deletedMemberships = await UserTenant.findAll({
      where: {},
      paranoid: false, // Include soft-deleted records
      attributes: ['id', 'userId', 'tenantId', 'deletedAt'],
    });

    const softDeletedCount = deletedMemberships.filter(m => m.deletedAt).length;
    
    if (softDeletedCount === 0) {
      console.log('✓ No soft-deleted memberships found');
      process.exit(0);
    }

    console.log(`Found ${softDeletedCount} soft-deleted memberships:`);
    deletedMemberships.filter(m => m.deletedAt).forEach(m => {
      console.log(`  - User ${m.userId} / Tenant ${m.tenantId} (deleted at ${m.deletedAt})`);
    });

    // Permanently delete soft-deleted records older than 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const deleted = await UserTenant.destroy({
      where: {
        deletedAt: {
          [sequelize.Sequelize.Op.lt]: thirtyDaysAgo,
        },
      },
      force: true, // Permanently delete
      paranoid: false,
    });

    console.log(`✓ Permanently deleted ${deleted} old soft-deleted memberships`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

cleanupDeletedMemberships();
