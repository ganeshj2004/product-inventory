const db = require('../config/db');
const config = require('../config/env');

const getHealth = async (req, res) => {
  const dbStatus = await db.testConnection();
  const isHealthy = dbStatus.connected;

  return res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? 'ok' : 'degraded',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      connected: dbStatus.connected,
      ...(dbStatus.connected
        ? { serverTime: dbStatus.serverTime }
        : { message: 'Database connection unavailable' }),
    },
  });
};

module.exports = {
  getHealth,
};
