import { Box } from '@mui/material';
import PageHeader from '../components/common/PageHeader';
import ErrorAlert from '../components/common/ErrorAlert';
import StatsCards from '../components/dashboard/StatsCards';
import CsvUploadCard from '../components/inventory/CsvUploadCard';
import InventorySection from '../components/inventory/InventorySection';

const DashboardPage = ({
  stats,
  statsLoading,
  statsError,
  categories,
  refreshKey,
  onDataChanged,
  onNotify,
}) => (
  <Box>
    <PageHeader
      title="Inventory Dashboard"
      subtitle="Monitor live stock metrics, import product batches via CSV, and manage your catalog."
    />

    {statsError && (
      <ErrorAlert message={statsError} onRetry={onDataChanged} sx={{ mb: 2.5 }} />
    )}

    <StatsCards stats={stats} loading={statsLoading} />

    <CsvUploadCard
      onUploadSuccess={() => {
        if (onDataChanged) onDataChanged();
      }}
      onNotify={onNotify}
    />

    <InventorySection
      categories={categories}
      refreshKey={refreshKey}
      onNotify={onNotify}
    />
  </Box>
);

export default DashboardPage;
