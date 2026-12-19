import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchProducts } from '../services/productService';
import { extractErrorMessage } from '../services/api';

const useProducts = (filters) => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: filters.page || 1,
    limit: filters.limit || 10,
    totalItems: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestIdRef = useRef(0);

  const { page, limit, search, category, stockStatus, sortBy, sortOrder } = filters;

  const loadProducts = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setLoading(true);
    setError('');
    try {
      const response = await fetchProducts({
        page,
        limit,
        search,
        category,
        stockStatus,
        sortBy,
        sortOrder,
      });
      if (requestId !== requestIdRef.current) return;
      setProducts(response.data || []);
      if (response.pagination) {
        setPagination(response.pagination);
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(extractErrorMessage(err, 'Failed to load products.'));
      setProducts([]);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, limit, search, category, stockStatus, sortBy, sortOrder]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return {
    products,
    pagination,
    loading,
    error,
    refetch: loadProducts,
  };
};

export default useProducts;
