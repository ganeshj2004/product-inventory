const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const config = require('./config/env');
const apiRoutes = require('./routes');
const { apiRateLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Trust first proxy in cloud environments (e.g., Render) for accurate rate limiting IP detection
app.set('trust proxy', 1);

// Security HTTP headers
app.use(helmet());

// CORS configuration supporting single or multiple comma-separated origins
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without Origin header (curl, health checks, server-to-server)
    if (!origin) {
      return callback(null, true);
    }
    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (config.allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS_ORIGIN_NOT_ALLOWED'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Disposition'],
  credentials: true,
};

app.use(cors(corsOptions));

// Body parsers with sensible limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Rate limiting on API routes
app.use('/api', apiRateLimiter);

// Root info endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'Product Inventory Management API',
    health: '/api/health',
  });
});

// Mount API routes
app.use('/api', apiRoutes);

// 404 & global error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
