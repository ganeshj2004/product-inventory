const AppError = require('../utils/AppError');

const REQUIRED_CSV_COLUMNS = ['product_name', 'sku', 'category', 'stock_qty'];

const ALLOWED_SORT_FIELDS = {
  id: 'id',
  product_name: 'product_name',
  sku: 'sku',
  category: 'category',
  stock_qty: 'stock_qty',
  created_at: 'created_at',
};

const MAX_LENGTHS = {
  product_name: 255,
  sku: 100,
  category: 150,
};

const MAX_STOCK_QTY = 2147483647; // PostgreSQL INTEGER max

const validateRequiredColumns = (headers) => {
  const headerSet = new Set(headers);
  const missingColumns = REQUIRED_CSV_COLUMNS.filter((col) => !headerSet.has(col));

  if (missingColumns.length > 0) {
    throw new AppError(
      `Missing required CSV column(s): ${missingColumns.join(', ')}. Expected columns: ${REQUIRED_CSV_COLUMNS.join(', ')}.`,
      400,
      { missingColumns, requiredColumns: REQUIRED_CSV_COLUMNS }
    );
  }
};

const parseStrictNonNegativeInt = (rawValue) => {
  if (rawValue === undefined || rawValue === null) {
    return null;
  }
  const str = String(rawValue).trim();
  if (str === '' || !/^\d+$/.test(str)) {
    return null;
  }
  const num = Number(str);
  if (!Number.isSafeInteger(num) || num < 0 || num > MAX_STOCK_QTY) {
    return null;
  }
  return num;
};

const validateProductRow = ({ rowNumber, data, hasExtraColumns }) => {
  const reasons = [];

  if (hasExtraColumns) {
    reasons.push('Malformed row: contains unexpected extra column(s)');
  }

  const productName = typeof data.product_name === 'string' ? data.product_name.trim() : '';
  const sku = typeof data.sku === 'string' ? data.sku.trim() : '';
  const category = typeof data.category === 'string' ? data.category.trim() : '';
  const rawStock = data.stock_qty;

  if (!productName) {
    reasons.push('Product name is required');
  } else if (productName.length > MAX_LENGTHS.product_name) {
    reasons.push(`Product name exceeds ${MAX_LENGTHS.product_name} characters`);
  }

  if (!sku) {
    reasons.push('SKU is required');
  } else if (sku.length > MAX_LENGTHS.sku) {
    reasons.push(`SKU exceeds ${MAX_LENGTHS.sku} characters`);
  }

  if (!category) {
    reasons.push('Category is required');
  } else if (category.length > MAX_LENGTHS.category) {
    reasons.push(`Category exceeds ${MAX_LENGTHS.category} characters`);
  }

  const stockQty = parseStrictNonNegativeInt(rawStock);
  if (stockQty === null) {
    reasons.push('Stock quantity must be a whole number greater than or equal to 0');
  }

  if (reasons.length > 0) {
    return {
      isValid: false,
      error: {
        row: rowNumber,
        sku: sku || null,
        reasons,
      },
    };
  }

  return {
    isValid: true,
    value: {
      product_name: productName,
      sku,
      category,
      stock_qty: stockQty,
    },
  };
};

const parseProductQueryParams = (query = {}) => {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(rawLimit, 100) : 10;

  const search = typeof query.search === 'string' ? query.search.trim().slice(0, 150) : '';
  const category =
    typeof query.category === 'string' && query.category.trim() !== '' && query.category.trim().toLowerCase() !== 'all'
      ? query.category.trim().slice(0, 150)
      : '';

  const rawStockStatus = typeof query.stockStatus === 'string' ? query.stockStatus.trim().toLowerCase() : '';
  const allowedStatuses = new Set(['all', 'low', 'in_stock', 'out_of_stock']);
  const stockStatus = allowedStatuses.has(rawStockStatus) && rawStockStatus !== 'all' ? rawStockStatus : '';

  const requestedSort = typeof query.sortBy === 'string' ? query.sortBy.trim().toLowerCase() : 'created_at';
  const sortBy = ALLOWED_SORT_FIELDS[requestedSort] || 'created_at';

  const requestedOrder = typeof query.sortOrder === 'string' ? query.sortOrder.trim().toLowerCase() : 'desc';
  const sortOrder = requestedOrder === 'asc' ? 'ASC' : 'DESC';

  return {
    page,
    limit,
    search,
    category,
    stockStatus,
    sortBy,
    sortOrder,
  };
};

module.exports = {
  REQUIRED_CSV_COLUMNS,
  validateRequiredColumns,
  validateProductRow,
  parseProductQueryParams,
};
