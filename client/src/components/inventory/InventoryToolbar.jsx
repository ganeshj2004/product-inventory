import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined';
import { STOCK_FILTER_OPTIONS } from '../../utils/constants';

const InventoryToolbar = ({
  searchValue,
  onSearchChange,
  category,
  onCategoryChange,
  categories,
  stockStatus,
  onStockStatusChange,
  onClearFilters,
  hasActiveFilters,
  onExport,
  exporting,
  disableExport,
}) => (
  <Box
    sx={{
      p: { xs: 2, sm: 2.5 },
      borderBottom: '1px solid #E2E8F0',
      display: 'flex',
      flexDirection: { xs: 'column', md: 'row' },
      alignItems: { xs: 'stretch', md: 'center' },
      justifyContent: 'space-between',
      gap: 2,
    }}
  >
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      sx={{ flexGrow: 1, alignItems: { xs: 'stretch', sm: 'center' } }}
    >
      {/* Search input */}
      <TextField
        size="small"
        placeholder="Search by product name or SKU..."
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        sx={{ minWidth: { sm: 260 }, flexGrow: { md: 1 }, maxWidth: { md: 380 } }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: '#94A3B8' }} />
              </InputAdornment>
            ),
            endAdornment: searchValue ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          },
        }}
      />

      {/* Category filter */}
      <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 185 } }}>
        <InputLabel id="category-filter-label">Category</InputLabel>
        <Select
          labelId="category-filter-label"
          value={category}
          label="Category"
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <MenuItem value="all">All Categories</MenuItem>
          {categories.map((cat) => (
            <MenuItem key={cat} value={cat}>
              {cat}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Stock status filter */}
      <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 170 } }}>
        <InputLabel id="stock-filter-label">Stock Status</InputLabel>
        <Select
          labelId="stock-filter-label"
          value={stockStatus}
          label="Stock Status"
          onChange={(e) => onStockStatusChange(e.target.value)}
        >
          {STOCK_FILTER_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {hasActiveFilters && (
        <Tooltip title="Reset all filters">
          <Button
            size="small"
            color="secondary"
            startIcon={<FilterAltOffOutlinedIcon fontSize="small" />}
            onClick={onClearFilters}
            sx={{ whiteSpace: 'nowrap', alignSelf: { xs: 'flex-start', sm: 'center' } }}
          >
            Clear
          </Button>
        </Tooltip>
      )}
    </Stack>

    {/* Export action */}
    <Button
      variant="outlined"
      size="small"
      startIcon={
        exporting ? <CircularProgress size={16} color="inherit" /> : <FileDownloadOutlinedIcon />
      }
      onClick={onExport}
      disabled={exporting || disableExport}
      sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
    >
      {exporting ? 'Exporting...' : 'Export CSV'}
    </Button>
  </Box>
);

export default InventoryToolbar;
