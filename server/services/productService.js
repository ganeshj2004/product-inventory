const db = require('../config/db');
const config = require('../config/env');
const AppError = require('../utils/AppError');
const { parseCsvBuffer } = require('../utils/csvParser');
const {
  validateRequiredColumns,
  validateProductRow,
} = require('../validators/productValidator');

const INSERT_CHUNK_SIZE = 500;
const MAX_ERROR_DETAILS = 50;
const MAX_SKIPPED_SAMPLE = 50;

const buildFilterClause = ({ search, category, stockStatus }) => {
  const conditions = [];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(product_name ILIKE $${params.length} OR sku ILIKE $${params.length})`);
  }

  if (category) {
    params.push(category);
    conditions.push(`LOWER(category) = LOWER($${params.length})`);
  }

  if (stockStatus === 'out_of_stock') {
    conditions.push('stock_qty = 0');
  } else if (stockStatus === 'low') {
    params.push(config.lowStockThreshold);
    conditions.push(`stock_qty < $${params.length}`);
  } else if (stockStatus === 'in_stock') {
    params.push(config.lowStockThreshold);
    conditions.push(`stock_qty >= $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
};

const getProducts = async ({ page, limit, search, category, stockStatus, sortBy, sortOrder }) => {
  const { whereClause, params } = buildFilterClause({ search, category, stockStatus });
  const offset = (page - 1) * limit;

  const countSql = `SELECT COUNT(*)::INTEGER AS total FROM products ${whereClause}`;
  const countResult = await db.query(countSql, params);
  const totalItems = countResult.rows[0]?.total || 0;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);

  const dataParams = [...params, limit, offset];
  const limitPlaceholder = `$${dataParams.length - 1}`;
  const offsetPlaceholder = `$${dataParams.length}`;

  const secondaryOrder = sortBy === 'id' ? '' : ', id DESC';
  const dataSql = `
    SELECT id, product_name, sku, category, stock_qty, created_at, updated_at
    FROM products
    ${whereClause}
    ORDER BY ${sortBy} ${sortOrder}${secondaryOrder}
    LIMIT ${limitPlaceholder}
    OFFSET ${offsetPlaceholder}
  `;

  const dataResult = await db.query(dataSql, dataParams);

  return {
    data: dataResult.rows.map((row) => ({
      id: Number(row.id),
      product_name: row.product_name,
      sku: row.sku,
      category: row.category,
      stock_qty: Number(row.stock_qty),
      is_low_stock: Number(row.stock_qty) < config.lowStockThreshold,
      created_at: row.created_at,
      updated_at: row.updated_at,
    })),
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
    },
  };
};

const getCategories = async () => {
  const sql = `
    SELECT MIN(category) AS category
    FROM products
    GROUP BY LOWER(category)
    ORDER BY LOWER(category) ASC
  `;
  const result = await db.query(sql);
  return result.rows.map((row) => row.category);
};

const getStats = async () => {
  const sql = `
    SELECT
      COUNT(*)::INTEGER AS total_products,
      COUNT(DISTINCT LOWER(category))::INTEGER AS total_categories,
      COALESCE(SUM(stock_qty), 0)::BIGINT AS total_stock_quantity,
      COUNT(*) FILTER (WHERE stock_qty < $1)::INTEGER AS low_stock_products,
      COUNT(*) FILTER (WHERE stock_qty = 0)::INTEGER AS out_of_stock_products
    FROM products
  `;
  const result = await db.query(sql, [config.lowStockThreshold]);
  const row = result.rows[0] || {};

  return {
    totalProducts: Number(row.total_products || 0),
    totalCategories: Number(row.total_categories || 0),
    totalStockQuantity: Number(row.total_stock_quantity || 0),
    lowStockProducts: Number(row.low_stock_products || 0),
    outOfStockProducts: Number(row.out_of_stock_products || 0),
    lowStockThreshold: config.lowStockThreshold,
  };
};

const getProductsForExport = async ({ search, category, stockStatus, sortBy, sortOrder }) => {
  const { whereClause, params } = buildFilterClause({ search, category, stockStatus });
  const secondaryOrder = sortBy === 'id' ? '' : ', id DESC';
  const sql = `
    SELECT id, product_name, sku, category, stock_qty, created_at
    FROM products
    ${whereClause}
    ORDER BY ${sortBy} ${sortOrder}${secondaryOrder}
  `;
  const result = await db.query(sql, params);
  return result.rows.map((row) => ({
    id: Number(row.id),
    product_name: row.product_name,
    sku: row.sku,
    category: row.category,
    stock_qty: Number(row.stock_qty),
    created_at: row.created_at,
  }));
};

const processCsvUpload = async (fileBuffer) => {
  // 1. Parse CSV and verify required headers
  const { headers, rows } = await parseCsvBuffer(fileBuffer);
  validateRequiredColumns(headers);

  if (rows.length === 0) {
    throw new AppError('The uploaded CSV file contains headers but no product rows.', 400);
  }

  // 2. Validate every row and collect valid / invalid records
  const totalRows = rows.length;
  const invalidErrors = [];
  const validProducts = [];

  for (const row of rows) {
    const validation = validateProductRow(row);
    if (!validation.isValid) {
      if (invalidErrors.length < MAX_ERROR_DETAILS) {
        invalidErrors.push(validation.error);
      }
      continue;
    }
    validProducts.push(validation.value);
  }

  const validRows = validProducts.length;
  const invalidRows = totalRows - validRows;

  // 3. Deduplicate valid records by SKU case-insensitively (keep first occurrence)
  const seenSkus = new Set();
  const uniqueProducts = [];
  let duplicatesRemoved = 0;

  for (const product of validProducts) {
    const normalizedSku = product.sku.toLowerCase();
    if (seenSkus.has(normalizedSku)) {
      duplicatesRemoved += 1;
      continue;
    }
    seenSkus.add(normalizedSku);
    uniqueProducts.push(product);
  }

  // If no unique valid rows exist, return accurate summary without hitting the DB unnecessarily
  if (uniqueProducts.length === 0) {
    return {
      totalRows,
      validRows,
      invalidRows,
      duplicatesRemoved,
      existingSkipped: 0,
      insertedCount: 0,
      errors: invalidErrors,
      errorsTruncated: invalidRows > invalidErrors.length,
      skippedSkus: [],
    };
  }

  // 4. Transactional check for existing SKUs & safe batch insert
  const client = await db.getClient();
  let insertedCount = 0;
  let existingSkipped = 0;
  const skippedSkus = [];

  try {
    await client.query('BEGIN');

    // Check existing SKUs in PostgreSQL (case-insensitive)
    const candidateLowerSkus = uniqueProducts.map((p) => p.sku.toLowerCase());
    const existingLowerSet = new Set();

    for (let i = 0; i < candidateLowerSkus.length; i += INSERT_CHUNK_SIZE) {
      const chunk = candidateLowerSkus.slice(i, i + INSERT_CHUNK_SIZE);
      const existingResult = await client.query(
        'SELECT LOWER(sku) AS sku_lower FROM products WHERE LOWER(sku) = ANY($1::text[])',
        [chunk]
      );
      for (const row of existingResult.rows) {
        existingLowerSet.add(row.sku_lower);
      }
    }

    const toInsert = [];
    for (const product of uniqueProducts) {
      if (existingLowerSet.has(product.sku.toLowerCase())) {
        existingSkipped += 1;
        if (skippedSkus.length < MAX_SKIPPED_SAMPLE) {
          skippedSkus.push(product.sku);
        }
      } else {
        toInsert.push(product);
      }
    }

    // Batch insert only brand-new products; ON CONFLICT DO NOTHING protects against concurrent uploads
    for (let i = 0; i < toInsert.length; i += INSERT_CHUNK_SIZE) {
      const chunk = toInsert.slice(i, i + INSERT_CHUNK_SIZE);
      const valuePlaceholders = [];
      const params = [];

      chunk.forEach((product, idx) => {
        const base = idx * 4;
        valuePlaceholders.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`);
        params.push(product.product_name, product.sku, product.category, product.stock_qty);
      });

      const insertSql = `
        INSERT INTO products (product_name, sku, category, stock_qty)
        VALUES ${valuePlaceholders.join(', ')}
        ON CONFLICT DO NOTHING
        RETURNING id
      `;

      const insertResult = await client.query(insertSql, params);
      const chunkInserted = insertResult.rowCount || 0;
      insertedCount += chunkInserted;

      const concurrentSkips = chunk.length - chunkInserted;
      if (concurrentSkips > 0) {
        existingSkipped += concurrentSkips;
      }
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  return {
    totalRows,
    validRows,
    invalidRows,
    duplicatesRemoved,
    existingSkipped,
    insertedCount,
    errors: invalidErrors,
    errorsTruncated: invalidRows > invalidErrors.length,
    skippedSkus,
  };
};

module.exports = {
  getProducts,
  getCategories,
  getStats,
  getProductsForExport,
  processCsvUpload,
};
