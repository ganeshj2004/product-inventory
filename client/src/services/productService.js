import api from './api';

export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const fetchProducts = async ({
  page = 1,
  limit = 10,
  search = '',
  category = '',
  stockStatus = 'all',
  sortBy = 'created_at',
  sortOrder = 'desc',
} = {}) => {
  const params = {
    page,
    limit,
    sortBy,
    sortOrder,
  };
  if (search.trim()) params.search = search.trim();
  if (category && category !== 'all') params.category = category;
  if (stockStatus && stockStatus !== 'all') params.stockStatus = stockStatus;

  const response = await api.get('/products', { params });
  return response.data;
};

export const fetchCategories = async () => {
  const response = await api.get('/products/categories');
  return response.data.data || [];
};

export const fetchStats = async () => {
  const response = await api.get('/products/stats');
  return response.data.data;
};

export const uploadProductsCsv = async (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/products/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (typeof onUploadProgress === 'function' && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onUploadProgress(percent);
      }
    },
  });

  return response.data;
};

export const exportProductsCsv = async ({
  search = '',
  category = '',
  stockStatus = 'all',
  sortBy = 'created_at',
  sortOrder = 'desc',
} = {}) => {
  const params = { sortBy, sortOrder };
  if (search.trim()) params.search = search.trim();
  if (category && category !== 'all') params.category = category;
  if (stockStatus && stockStatus !== 'all') params.stockStatus = stockStatus;

  let response;
  try {
    response = await api.get('/products/export', {
      params,
      responseType: 'blob',
    });
  } catch (error) {
    // When responseType is 'blob', Axios wraps JSON error responses inside a Blob
    if (error?.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const parsed = JSON.parse(text);
        if (parsed?.message) {
          error.response.data = parsed;
        }
      } catch {
        // Ignore parse failure and fall back to default error handling
      }
    }
    throw error;
  }

  const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'inventory-export.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
