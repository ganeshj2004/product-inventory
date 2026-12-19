const config = require('../config/env');
const AppError = require('../utils/AppError');

const notFoundHandler = (req, res, next) => {
  next(new AppError(`API endpoint not found: ${req.method} ${req.originalUrl}`, 404));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Operational errors intentionally thrown by our application
  if (err instanceof AppError) {
    const payload = {
      success: false,
      message: err.message,
    };
    if (err.details) {
      payload.details = err.details;
    }
    return res.status(err.statusCode).json(payload);
  }

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.',
    });
  }

  // CORS origin rejected
  if (err.message === 'CORS_ORIGIN_NOT_ALLOWED') {
    return res.status(403).json({
      success: false,
      message: 'Origin is not permitted by CORS policy.',
    });
  }

  // Log unexpected errors server-side without leaking internals to clients
  console.error(`[${new Date().toISOString()}] Error:`, err.code || err.name, err.message);
  if (!config.isProduction && err.stack) {
    console.error(err.stack);
  }

  // Map common PostgreSQL / database errors to safe user-facing messages
  switch (err.code) {
    case 'DB_NOT_CONFIGURED':
      return res.status(503).json({
        success: false,
        message: 'Database is not configured. Please contact the administrator.',
      });
    case 'ECONNREFUSED':
    case 'ENOTFOUND':
    case 'ETIMEDOUT':
    case '57P03':
      return res.status(503).json({
        success: false,
        message: 'Database service is temporarily unavailable. Please try again shortly.',
      });
    case '28P01':
      return res.status(503).json({
        success: false,
        message: 'Database authentication failed. Please verify server configuration.',
      });
    case '42P01':
      return res.status(500).json({
        success: false,
        message: 'Database schema is not initialized yet. Please run the schema setup.',
      });
    case '23505':
      return res.status(409).json({
        success: false,
        message: 'A product with the same SKU already exists.',
      });
    case '23514':
    case '22P02':
      return res.status(400).json({
        success: false,
        message: 'Invalid product data provided.',
      });
    default:
      return res.status(500).json({
        success: false,
        message: 'An unexpected server error occurred. Please try again later.',
      });
  }
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
