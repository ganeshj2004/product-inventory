const fs = require('fs');
const path = require('path');
const { query, closePool } = require('../config/db');
const config = require('../config/env');

const initializeDatabase = async () => {
  if (!config.databaseUrl) {
    console.error('Error: DATABASE_URL is not set. Copy server/.env.example to server/.env and configure it.');
    process.exitCode = 1;
    return;
  }

  const schemaPath = path.resolve(__dirname, '..', '..', 'database', 'schema.sql');
  if (!fs.existsSync(schemaPath)) {
    console.error(`Error: Schema file not found at ${schemaPath}`);
    process.exitCode = 1;
    return;
  }

  try {
    const sql = fs.readFileSync(schemaPath, 'utf8');
    await query(sql);
    console.log('Database schema initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize database schema:', err.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
};

if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;
