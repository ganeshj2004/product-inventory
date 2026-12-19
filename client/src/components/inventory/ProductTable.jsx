import {
  Box,
  Chip,
  LinearProgress,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Typography,
} from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import EmptyState from '../common/EmptyState';
import ErrorAlert from '../common/ErrorAlert';
import { ROWS_PER_PAGE_OPTIONS } from '../../utils/constants';
import { formatDate, formatNumber, getStockStatus } from '../../utils/formatters';

const COLUMNS = [
  { id: 'id', label: 'Product ID', width: 110, sortable: true },
  { id: 'product_name', label: 'Product Name', minWidth: 220, sortable: true },
  { id: 'sku', label: 'SKU', minWidth: 140, sortable: true },
  { id: 'category', label: 'Category', minWidth: 140, sortable: true },
  { id: 'stock_qty', label: 'Stock Quantity', width: 140, align: 'right', sortable: true },
  { id: 'status', label: 'Stock Status', width: 150, sortable: false },
  { id: 'created_at', label: 'Created Date', width: 140, sortable: true },
];

const ProductTable = ({
  products,
  pagination,
  loading,
  error,
  sortBy,
  sortOrder,
  onSortChange,
  onPageChange,
  onRowsPerPageChange,
  onRetry,
  hasActiveFilters,
  onClearFilters,
}) => {
  const handleRequestSort = (columnId) => {
    const isAsc = sortBy === columnId && sortOrder === 'asc';
    onSortChange(columnId, isAsc ? 'desc' : 'asc');
  };

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <ErrorAlert message={error} onRetry={onRetry} />
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative' }}>
      {loading && products.length > 0 && (
        <LinearProgress
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 2,
            zIndex: 2,
          }}
        />
      )}

      <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
        <Table sx={{ minWidth: 820 }} aria-label="Product inventory table">
          <TableHead>
            <TableRow>
              {COLUMNS.map((col) => (
                <TableCell
                  key={col.id}
                  align={col.align || 'left'}
                  sx={{
                    width: col.width,
                    minWidth: col.minWidth,
                    py: 1.5,
                  }}
                  sortDirection={sortBy === col.id ? sortOrder : false}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={sortBy === col.id}
                      direction={sortBy === col.id ? sortOrder : 'asc'}
                      onClick={() => handleRequestSort(col.id)}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading && products.length === 0 ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <TableRow key={`skeleton-${idx}`}>
                  {COLUMNS.map((col) => (
                    <TableCell key={col.id} sx={{ py: 1.75 }}>
                      <Skeleton variant="text" width={col.width ? '65%' : '80%'} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} sx={{ p: 0, borderBottom: 'none' }}>
                  <EmptyState
                    title={hasActiveFilters ? 'No matching products' : 'No products in inventory yet'}
                    description={
                      hasActiveFilters
                        ? 'Try adjusting your search query, category, or stock status filters.'
                        : 'Upload a CSV file to import your first batch of products into PostgreSQL.'
                    }
                    actionLabel={hasActiveFilters ? 'Clear Filters' : undefined}
                    onAction={hasActiveFilters ? onClearFilters : undefined}
                  />
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => {
                const status = getStockStatus(product.stock_qty);
                const isLowStock = product.stock_qty < 10;
                const isOutOfStock = product.stock_qty === 0;

                return (
                  <TableRow
                    key={product.id}
                    hover
                    sx={{
                      bgcolor: isOutOfStock
                        ? '#FEF2F2'
                        : isLowStock
                          ? '#FFFBEB'
                          : 'transparent',
                      '&:hover': {
                        bgcolor: isOutOfStock
                          ? '#FEE2E2 !important'
                          : isLowStock
                            ? '#FEF3C7 !important'
                            : '#F8FAFC !important',
                      },
                      '&:last-child td': {
                        borderBottom: 0,
                      },
                    }}
                  >
                    <TableCell sx={{ fontWeight: 500, color: '#64748B' }}>
                      #{product.id}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A' }}>
                        {product.product_name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box
                        component="span"
                        sx={{
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                          fontSize: '0.8125rem',
                          px: 1,
                          py: 0.35,
                          borderRadius: 1,
                          bgcolor: isLowStock ? 'rgba(255,255,255,0.85)' : '#F1F5F9',
                          border: '1px solid #E2E8F0',
                          color: '#334155',
                          display: 'inline-block',
                        }}
                      >
                        {product.sku}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: '#334155' }}>
                        {product.category}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.5,
                          fontWeight: 700,
                          color: isOutOfStock ? '#B91C1C' : isLowStock ? '#B45309' : '#0F172A',
                        }}
                      >
                        {isLowStock && (
                          <WarningAmberRoundedIcon
                            sx={{
                              fontSize: 16,
                              color: isOutOfStock ? '#DC2626' : '#D97706',
                            }}
                          />
                        )}
                        {formatNumber(product.stock_qty)}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={status.label}
                        sx={{
                          bgcolor:
                            status.key === 'out_of_stock'
                              ? '#FEE2E2'
                              : status.key === 'low_stock'
                                ? '#FEF3C7'
                                : '#DCFCE7',
                          color:
                            status.key === 'out_of_stock'
                              ? '#991B1B'
                              : status.key === 'low_stock'
                                ? '#92400E'
                                : '#166534',
                          border: '1px solid',
                          borderColor:
                            status.key === 'out_of_stock'
                              ? '#FECACA'
                              : status.key === 'low_stock'
                                ? '#FDE68A'
                                : '#BBF7D0',
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: '#64748B', whiteSpace: 'nowrap' }}>
                      {formatDate(product.created_at)}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={pagination.totalItems || 0}
        page={Math.max((pagination.page || 1) - 1, 0)}
        rowsPerPage={pagination.limit || 10}
        rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
        onPageChange={(_, newPage) => onPageChange(newPage + 1)}
        onRowsPerPageChange={(e) => onRowsPerPageChange(Number.parseInt(e.target.value, 10))}
        sx={{
          borderTop: '1px solid #E2E8F0',
          '.MuiTablePagination-toolbar': {
            flexWrap: 'wrap',
            px: { xs: 1.5, sm: 2.5 },
          },
        }}
      />
    </Box>
  );
};

export default ProductTable;
