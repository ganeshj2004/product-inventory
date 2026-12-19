import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import theme from './theme/theme';
import AppLayout from './components/layout/AppLayout';
import NotificationSnackbar from './components/common/NotificationSnackbar';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage';
import UploadPage from './pages/UploadPage';
import useStats from './hooks/useStats';
import useCategories from './hooks/useCategories';
import { checkHealth } from './services/productService';

const AppContent = () => {
  const { stats, loading: statsLoading, error: statsError, refetch: refetchStats } = useStats();
  const { categories, refetch: refetchCategories } = useCategories();
  const [refreshKey, setRefreshKey] = useState(0);
  const [apiStatus, setApiStatus] = useState('checking');
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'info',
  });

  const verifyApiHealth = useCallback(async () => {
    try {
      const res = await checkHealth();
      setApiStatus(res?.database?.connected ? 'online' : 'degraded');
    } catch (err) {
      if (err?.response?.status === 503) {
        setApiStatus('degraded');
      } else {
        setApiStatus('offline');
      }
    }
  }, []);

  useEffect(() => {
    verifyApiHealth();
  }, [verifyApiHealth]);

  const showNotification = useCallback((message, severity = 'info') => {
    setNotification({ open: true, message, severity });
  }, []);

  const handleCloseNotification = useCallback((_, reason) => {
    if (reason === 'clickaway') return;
    setNotification((prev) => ({ ...prev, open: false }));
  }, []);

  const handleDataChanged = useCallback(() => {
    verifyApiHealth();
    refetchStats();
    refetchCategories();
    setRefreshKey((prev) => prev + 1);
  }, [verifyApiHealth, refetchStats, refetchCategories]);

  return (
    <AppLayout apiStatus={apiStatus} onRefreshAll={handleDataChanged}>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              stats={stats}
              statsLoading={statsLoading}
              statsError={statsError}
              categories={categories}
              refreshKey={refreshKey}
              onDataChanged={handleDataChanged}
              onNotify={showNotification}
            />
          }
        />
        <Route
          path="/inventory"
          element={
            <InventoryPage
              stats={stats}
              statsLoading={statsLoading}
              statsError={statsError}
              categories={categories}
              refreshKey={refreshKey}
              onDataChanged={handleDataChanged}
              onNotify={showNotification}
            />
          }
        />
        <Route
          path="/upload"
          element={
            <UploadPage
              onDataChanged={handleDataChanged}
              onNotify={showNotification}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <NotificationSnackbar
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={handleCloseNotification}
      />
    </AppLayout>
  );
};

const App = () => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  </ThemeProvider>
);

export default App;
