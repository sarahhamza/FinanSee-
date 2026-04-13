// Simple test script to diagnose bank account issues
const path = require('path');
require('ts-node').register({
  project: path.join(__dirname, 'tsconfig.json'),
});

async function test() {
  try {
    console.log('Starting diagnostic test...');
    
    // Load database config
    console.log('1. Loading database configuration...');
    const { sequelize } = require('./src/config/database');
    console.log('   ✓ Database config loaded');
    
    // Load models
    console.log('2. Loading models...');
    const models = require('./src/models');
    console.log('   ✓ Models loaded');
    console.log('   Available models:', Object.keys(models));
    
    // Check BankAccount model
    console.log('3. Checking BankAccount model...');
    const { BankAccount } = require('./src/models');
    console.log('   ✓ BankAccount model loaded');
    console.log('   Table name:', BankAccount.tableName);
    console.log('   Columns:', Object.keys(BankAccount.rawAttributes || {}));
    
    // Try to authenticate
    console.log('4. Testing database connection...');
    await sequelize.authenticate();
    console.log('   ✓ Database connection successful');
    
    // Try a simple query
    console.log('5. Testing BankAccount query...');
    const testTenantId = '00000000-0000-0000-0000-000000000001'; // Example tenant
    const result = await BankAccount.findAll({
      where: { tenantId: testTenantId },
      limit: 1,
    });
    console.log('   ✓ Query successful');
    console.log('   Found', result.length, 'records');
    
    console.log('\n✅ All diagnostics passed!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Diagnostic failed:');
    console.error('Error:', error.message);
    if (error.stack) {
      console.error('Stack:', error.stack);
    }
    if (error.errors) {
      console.error('Sequelize errors:', error.errors);
    }
    process.exit(1);
  }
}

test();
