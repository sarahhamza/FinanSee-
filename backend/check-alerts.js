const { Sequelize } = require('sequelize');
const config = require('./dist/config/database').default;

const sequelize = new Sequelize(config);

(async () => {
  try {
    console.log('🔍 Checking invoice_duplicate_alerts table...\n');
    
    const result = await sequelize.query(
      `SELECT * FROM invoice_duplicate_alerts LIMIT 5;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    console.log('Total records found:', result.length);
    if (result.length > 0) {
      console.log('\nFirst record:');
      console.log(JSON.stringify(result[0], null, 2));
    } else {
      console.log('⚠️  NO ALERTS IN DATABASE');
    }

    await sequelize.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
