export const DRAWER_WIDTH = 248;

export const LOW_STOCK_THRESHOLD = 10;

export const MAX_CSV_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const DEFAULT_ROWS_PER_PAGE = 10;

export const ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

export const STOCK_FILTER_OPTIONS = [
  { value: 'all', label: 'All Stock Levels' },
  { value: 'in_stock', label: 'In Stock (10+)' },
  { value: 'low', label: 'Low Stock (< 10)' },
  { value: 'out_of_stock', label: 'Out of Stock (0)' },
];

export const SAMPLE_CSV_CONTENT = [
  'product_name,sku,category,stock_qty',
  'Wireless Mouse,SKU-1001,Electronics,45',
  'Mechanical Keyboard,SKU-1002,Electronics,8',
  'Steel Water Bottle,SKU-2040,Kitchen,6',
  'Ceramic Coffee Mug,SKU-2041,Kitchen,32',
  'Ergonomic Desk Lamp,SKU-3010,Office,0',
  'USB-C Hub Adapter,SKU-1003,Electronics,19',
].join('\n');
