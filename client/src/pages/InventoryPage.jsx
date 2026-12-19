import { Box, Button } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import ErrorAlert from '../components/common/ErrorAlert';
import StatsCards from '../components/dashboard/StatsCards';
import InventorySection from '../components/inventory/InventorySection';

const InventoryPage = ({
  stats,
  statsLoading,
  statsError,
  categories,
  refreshKey,
  onDataChanged,
  onNotify,
}) => {
  const navigate = useNavigate();

  return (
    <Box>
      <PageHeader
        title="Product Inventory"
        subtitle="Search, filter by category or stock level, sort, and export your filtered inventory."
        actions={
          <Button
            variant="contained"
            startIcon={<CloudUploadOutlinedIcon />}
            onClick={() => navigate('/upload')}
          >
            Import CSV
          </Button>
        }
      />

      {statsError && (
        <ErrorAlert message={statsError} onRetry={onDataChanged} sx={{ mb: 2.5 }} />
      )}

      <StatsCards stats={stats} loading={statsLoading} />

      <InventorySection
        categories={categories}
        refreshKey={refreshKey}
        onNotify={onNotify}
      />
    </Box>
  );
};

export default InventoryPage;
