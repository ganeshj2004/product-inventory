import { useCallback, useEffect, useState } from 'react';
import { fetchStats } from '../services/productService';
import { extractErrorMessage } from '../services/api';

const DEFAULT_STATS = {
  totalProducts: 0,
  totalCategories: 0,
  totalStockQuantity: 0,
  lowStockProducts: 0,
  outOfStockProducts: 0,
  lowStockThreshold: 10,
};

const useStats = () => {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchStats();
      setStats({ ...DEFAULT_STATS, ...data });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return {
    stats,
    loading,
    error,
    refetch: loadStats,
  };
};

export default useStats;
