import { AppBar, Box, Chip, IconButton, Toolbar, Tooltip, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import RefreshIcon from '@mui/icons-material/Refresh';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { DRAWER_WIDTH } from '../../utils/constants';

const TopBar = ({ onOpenMobileMenu, apiStatus, onRefreshAll }) => {
  const statusConfig = {
    online: { label: 'Database Connected', color: '#16A34A', bg: '#F0FDF4', border: '#BBF7D0' },
    offline: { label: 'Backend Unreachable', color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' },
    degraded: { label: 'Database Offline', color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' },
    checking: { label: 'Checking Status...', color: '#64748B', bg: '#F8FAFC', border: '#E2E8F0' },
  }[apiStatus] || { label: 'Checking Status...', color: '#64748B', bg: '#F8FAFC', border: '#E2E8F0' };

  return (
    <AppBar
      position="fixed"
      color="inherit"
      elevation={0}
      sx={{
        width: { lg: `calc(100% - ${DRAWER_WIDTH}px)` },
        ml: { lg: `${DRAWER_WIDTH}px` },
        bgcolor: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid #E2E8F0',
      }}
    >
      <Toolbar sx={{ height: 64, px: { xs: 2, sm: 3 }, justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            color="inherit"
            aria-label="Open navigation menu"
            edge="start"
            onClick={onOpenMobileMenu}
            sx={{ display: { lg: 'none' }, color: 'text.primary' }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 600, color: '#0F172A', display: { xs: 'none', sm: 'block' } }}
          >
            Product Inventory Management
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Chip
            size="small"
            icon={
              <FiberManualRecordIcon
                sx={{
                  fontSize: '10px !important',
                  color: `${statusConfig.color} !important`,
                }}
              />
            }
            label={statusConfig.label}
            sx={{
              bgcolor: statusConfig.bg,
              color: statusConfig.color,
              border: `1px solid ${statusConfig.border}`,
              fontWeight: 600,
              fontSize: '0.75rem',
            }}
          />
          {onRefreshAll && (
            <Tooltip title="Refresh dashboard data">
              <IconButton
                size="small"
                onClick={onRefreshAll}
                aria-label="Refresh dashboard data"
                sx={{
                  border: '1px solid #E2E8F0',
                  borderRadius: 2,
                  color: 'text.secondary',
                }}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default TopBar;
