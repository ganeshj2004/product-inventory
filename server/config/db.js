const { Pool } = require('pg');
const config = require('./env');

const resolveSslConfig = () => {
  if (config.dbSslOverride === false) {
    return false;
  }
  if (config.dbSslOverride === true) {
    return { rejectUnauthorized: false };
  }
  if (!config.databaseUrl) {
    return false;
  }
  try {
    const parsed = new URL(config.databaseUrl);
    const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
    const sslMode = parsed.searchParams.get('sslmode');
    if (sslMode === 'disable') {
      return false;
    }
    if (localHosts.has(parsed.hostname)) {
      return false;
    }
    return { rejectUnauthorized: false };
  } catch {
    return false;
  }
};

let pool = null;

const getPool = () => {
  if (!pool) {
    pool = new Pool({
      connectionString: config.databaseUrl || undefined,
      ssl: resolveSslConfig(),
      max: 15,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    pool.on('error', (err) => {
      console.error('Unexpected PostgreSQL pool error:', err.message);
    });
  }
  return pool;
};

const query = (text, params = []) => {
  if (!config.databaseUrl) {
    const error = new Error('DATABASE_URL is not configured.');
    error.code = 'DB_NOT_CONFIGURED';
    return Promise.reject(error);
  }
  return getPool().query(text, params);
};

const getClient = () => {
  if (!config.databaseUrl) {
    const error = new Error('DATABASE_URL is not configured.');
    error.code = 'DB_NOT_CONFIGURED';
    return Promise.reject(error);
  }
  return getPool().connect();
};

const testConnection = async () => {
  if (!config.databaseUrl) {
    return {
      connected: false,
      message: 'DATABASE_URL is not configured in server/.env',
    };
  }
  try {
    const result = await query('SELECT NOW() AS current_time');
    return {
      connected: true,
      serverTime: result.rows[0].current_time,
    };
  } catch (err) {
    return {
      connected: false,
      message: err.message,
      code: err.code,
    };
  }
};

const closePool = async () => {
  if (pool) {
    await pool.end();
    pool = null;
  }
};

module.exports = {
  getPool,
  query,
  getClient,
  testConnection,
  closePool,
};
