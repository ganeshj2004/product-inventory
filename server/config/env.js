const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const parseAllowedOrigins = (value) => {
  if (!value || typeof value !== 'string') {
    return ['http://localhost:5173'];
  }
  return value
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

const parseBoolean = (value) => {
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim().toLowerCase();
  if (['true', '1', 'yes', 'require'].includes(normalized)) return true;
  if (['false', '0', 'no', 'disable'].includes(normalized)) return false;
  return undefined;
};

const port = Number.parseInt(process.env.PORT, 10) || 5000;
const maxUploadSizeMb = Number.parseFloat(process.env.MAX_UPLOAD_SIZE_MB) || 5;

const config = {
  port,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  databaseUrl: process.env.DATABASE_URL || '',
  dbSslOverride: parseBoolean(process.env.DB_SSL),
  allowedOrigins: parseAllowedOrigins(process.env.CLIENT_URL),
  maxUploadSizeBytes: Math.round(maxUploadSizeMb * 1024 * 1024),
  maxUploadSizeMb,
  lowStockThreshold: 10,
};

module.exports = config;
