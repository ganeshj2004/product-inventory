import { useCallback, useEffect, useState } from 'react';
import { Card } from '@mui/material';
import InventoryToolbar from './InventoryToolbar';
import ProductTable from './ProductTable';
import useDebounce from '../../hooks/useDebounce';
import useProducts from '../../hooks/useProducts';
import { exportProductsCsv } from '../../services/productService';
import { extractErrorMessage } from '../../services/api';
import { DEFAULT_ROWS_PER_PAGE } from '../../utils/constants';

const InventorySection = ({ categories, refreshKey, onNotify }) => {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 350);
  const [category, setCategory] = useState('all');
  const [stockStatus, setStockStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_ROWS_PER_PAGE);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [exporting, setExporting] = useState(false);

  const { products, pagination, loading, error, refetch } = useProducts({
    page,
    limit,
    search: debouncedSearch,
    category,
    stockStatus,
    sortBy,
    sortOrder,
  });

  // Trigger refetch when parent increments refreshKey (e.g. after CSV upload or topbar refresh)
  useEffect(() => {
    if (refreshKey > 0) {
      refetch();
    }
  }, [refreshKey, refetch]);

  // Reset to page 1 when debounced search changes
  const handleSearchChange = useCallback((value) => {
    setSearchInput(value);
    setPage(1);
  }, []);

  const handleCategoryChange = useCallback((value) => {
    setCategory(value);
    setPage(1);
  }, []);

  const handleStockStatusChange = useCallback((value) => {
    setStockStatus(value);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((columnId, nextOrder) => {
    setSortBy(columnId);
    setSortOrder(nextOrder);
    setPage(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchInput('');
    setCategory('all');
    setStockStatus('all');
    setPage(1);
  }, []);

  const hasActiveFilters = Boolean(searchInput.trim() || category !== 'all' || stockStatus !== 'all');

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await exportProductsCsv({
        search: debouncedSearch,
        category,
        stockStatus,
        sortBy,
        sortOrder,
      });
      if (onNotify) {
        onNotify('Inventory exported to inventory-export.csv.', 'success');
      }
    } catch (err) {
      if (onNotify) {
        onNotify(extractErrorMessage(err, 'Failed to export inventory CSV.'), 'error');
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <Card>
      <InventoryToolbar
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        category={category}
        onCategoryChange={handleCategoryChange}
        categories={categories}
        stockStatus={stockStatus}
        onStockStatusChange={handleStockStatusChange}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
        onExport={handleExport}
        exporting={exporting}
        disableExport={loading || (pagination.totalItems === 0 && !error)}
      />

      <ProductTable
        products={products}
        pagination={pagination}
        loading={loading}
        error={error}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        onPageChange={setPage}
        onRowsPerPageChange={(nextLimit) => {
          setLimit(nextLimit);
          setPage(1);
        }}
        onRetry={refetch}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
      />
    </Card>
  );
};

export default InventorySection;
