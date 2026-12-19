const app = require('./app');
const config = require('./config/env');
const db = require('./config/db');

let server;

const startServer = async () => {
  const dbStatus = await db.testConnection();
  if (dbStatus.connected) {
    console.log('PostgreSQL database connection established.');
  } else {
    console.warn(`Warning: PostgreSQL connection failed (${dbStatus.message}).`);
    console.warn('Check server/.env DATABASE_URL and ensure PostgreSQL is running.');
  }

  server = app.listen(config.port, () => {
    console.log(`Server running in ${config.nodeEnv} mode on http://localhost:${config.port}`);
    console.log(`Health check available at http://localhost:${config.port}/api/health`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Error: Port ${config.port} is already in use.`);
    } else {
      console.error('Server failed to start:', err.message);
    }
    process.exit(1);
  });
};

const shutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await db.closePool();
      console.log('Server and database pool closed.');
      process.exit(0);
    });
    // Force exit after 10 seconds if hanging
    setTimeout(() => {
      process.exit(1);
    }, 10000).unref();
  } else {
    await db.closePool();
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
