// Test script that simulates the controller call
const path = require('path');
require('ts-node').register({
  project: path.join(__dirname, 'tsconfig.json'),
});

async function test() {
  try {
    console.log('Testing BankAccountService.getTenantBankAccounts()...\n');
    
    // Load the service
    const { BankAccountService } = require('./src/services/bank-account.service');
    const service = new BankAccountService();
    
    // Test with a sample tenant ID
    const testTenantId = '00000000-0000-0000-0000-000000000001';
    console.log('1. Calling getTenantBankAccounts with tenantId:', testTenantId);
    
    const result = await service.getTenantBankAccounts(testTenantId, {
      search: undefined,
      isActive: undefined,
      sortBy: undefined,
      sortOrder: 'ASC',
    });
    
    console.log('2. Result received:');
    console.log('   Type:', typeof result);
    console.log('   Is Array:', Array.isArray(result));
    console.log('   Length:', result.length);
    if (result.length > 0) {
      console.log('   First item:', JSON.stringify(result[0], null, 2));
    }
    
    console.log('\n✅ Service call successful!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Service call failed:');
    console.error('Error:', error.message);
    if (error.stack) {
      console.error('Stack:', error.stack);
    }
    process.exit(1);
  }
}

test();
