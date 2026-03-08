const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'finansee_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function addPasswordResetFields() {
  const client = await pool.connect();
  
  try {
    console.log('Adding password reset fields to users table...');
    
    await client.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255),
      ADD COLUMN IF NOT EXISTS password_reset_expires TIMESTAMP;
    `);
    
    console.log('✓ Password reset fields added');
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS users_password_reset_token_index 
      ON users (password_reset_token);
    `);
    
    console.log('✓ Index created');
    console.log('✓ Migration completed successfully!');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

addPasswordResetFields();
