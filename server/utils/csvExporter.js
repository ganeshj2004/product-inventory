/**
 * Safely neutralizes spreadsheet formula injection for values starting with
 * =, +, -, @, tab, or carriage return, and applies RFC 4180 CSV escaping.
 */
const escapeCsvValue = (value) => {
  if (value === null || value === undefined) {
    return '';
  }
  let stringValue = String(value);

  // Neutralize formula injection only for non-numeric strings
  if (/^[=+\-@\t\r]/.test(stringValue) && Number.isNaN(Number(stringValue))) {
    stringValue = `'${stringValue}`;
  }

  if (/[",\r\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
};

const formatDateIso = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString();
};

const getStockStatusLabel = (stockQty) => {
  const qty = Number(stockQty);
  if (qty <= 0) return 'Out of Stock';
  if (qty < 10) return 'Low Stock';
  return 'In Stock';
};

/**
 * Converts product records into a downloadable CSV string with UTF-8 BOM
 * for clean rendering in Excel and spreadsheet editors.
 */
const buildProductsCsv = (products) => {
  const headers = [
    'Product ID',
    'Product Name',
    'SKU',
    'Category',
    'Stock Quantity',
    'Stock Status',
    'Created Date',
  ];

  const lines = [headers.join(',')];

  for (const product of products) {
    const row = [
      escapeCsvValue(product.id),
      escapeCsvValue(product.product_name),
      escapeCsvValue(product.sku),
      escapeCsvValue(product.category),
      escapeCsvValue(product.stock_qty),
      escapeCsvValue(getStockStatusLabel(product.stock_qty)),
      escapeCsvValue(formatDateIso(product.created_at)),
    ];
    lines.push(row.join(','));
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
};

module.exports = {
  buildProductsCsv,
  escapeCsvValue,
};
