const express = require('express');
const {
  uploadProductsCsv,
  listProducts,
  listCategories,
  getInventoryStats,
  exportProductsCsv,
} = require('../controllers/productController');
const { uploadSingleCsv } = require('../middleware/upload');
const { uploadRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Static routes defined cleanly before any future parameterized routes
router.post('/upload', uploadRateLimiter, uploadSingleCsv, uploadProductsCsv);
router.get('/categories', listCategories);
router.get('/stats', getInventoryStats);
router.get('/export', exportProductsCsv);
router.get('/', listProducts);

module.exports = router;
