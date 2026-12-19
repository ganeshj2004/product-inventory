import { LOW_STOCK_THRESHOLD } from './constants';

export const formatNumber = (value) => {
  const num = Number(value);
  if (Number.isNaN(num)) return '0';
  return new Intl.NumberFormat('en-US').format(num);
};

export const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(date);
};

export const formatFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const size = bytes / 1024 ** idx;
  return `${size < 10 && idx > 0 ? size.toFixed(2) : size.toFixed(1)} ${units[idx]}`;
};

export const getStockStatus = (stockQty) => {
  const qty = Number(stockQty);
  if (qty <= 0) {
    return {
      key: 'out_of_stock',
      label: 'Out of Stock',
      color: 'error',
    };
  }
  if (qty < LOW_STOCK_THRESHOLD) {
    return {
      key: 'low_stock',
      label: 'Low Stock',
      color: 'warning',
    };
  }
  return {
    key: 'in_stock',
    label: 'In Stock',
    color: 'success',
  };
};

export const downloadTextFile = (content, filename, mimeType = 'text/csv;charset=utf-8;') => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
