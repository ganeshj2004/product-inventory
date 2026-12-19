const productService = require('../services/productService');
const { parseProductQueryParams } = require('../validators/productValidator');
const { buildProductsCsv } = require('../utils/csvExporter');

const uploadProductsCsv = async (req, res, next) => {
  try {
    const summary = await productService.processCsvUpload(req.file.buffer);
    const message =
      summary.insertedCount > 0
        ? `Successfully imported ${summary.insertedCount} product${summary.insertedCount === 1 ? '' : 's'}.`
        : 'CSV processed. No new products were inserted.';

    return res.status(200).json({
      success: true,
      message,
      summary,
    });
  } catch (err) {
    return next(err);
  }
};

const listProducts = async (req, res, next) => {
  try {
    const queryParams = parseProductQueryParams(req.query);
    const result = await productService.getProducts(queryParams);

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (err) {
    return next(err);
  }
};

const listCategories = async (req, res, next) => {
  try {
    const categories = await productService.getCategories();

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (err) {
    return next(err);
  }
};

const getInventoryStats = async (req, res, next) => {
  try {
    const stats = await productService.getStats();

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    return next(err);
  }
};

const exportProductsCsv = async (req, res, next) => {
  try {
    const queryParams = parseProductQueryParams(req.query);
    const products = await productService.getProductsForExport(queryParams);
    const csvContent = buildProductsCsv(products);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory-export.csv"');
    res.setHeader('Cache-Control', 'no-store');

    return res.status(200).send(csvContent);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  uploadProductsCsv,
  listProducts,
  listCategories,
  getInventoryStats,
  exportProductsCsv,
};
