import {
  Box,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import WidgetsRoundedIcon from '@mui/icons-material/WidgetsRounded';
import { useLocation, useNavigate } from 'react-router-dom';
import { DRAWER_WIDTH } from '../../utils/constants';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: DashboardOutlinedIcon },
  { label: 'Inventory', path: '/inventory', icon: Inventory2OutlinedIcon },
  { label: 'CSV Upload', path: '/upload', icon: CloudUploadOutlinedIcon },
];

const SidebarContent = ({ onNavigate }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleClick = (path) => {
    navigate(path);
    if (onNavigate) onNavigate();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: '#FFFFFF' }}>
      {/* Brand header */}
      <Box
        sx={{
          px: 2.5,
          py: 2.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          height: 64,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            bgcolor: 'primary.main',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <WidgetsRoundedIcon fontSize="small" />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}
            noWrap
          >
            InvenTrack
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }} noWrap>
            Inventory Console
          </Typography>
        </Box>
      </Box>

      <Divider />

      {/* Navigation links */}
      <Box sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        <Typography
          variant="caption"
          sx={{
            px: 1.5,
            mb: 1,
            display: 'block',
            color: '#94A3B8',
            fontWeight: 600,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          Workspace
        </Typography>
        <List disablePadding>
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <ListItem key={path} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => handleClick(path)}
                  selected={isActive}
                  sx={{
                    borderRadius: 2,
                    py: 1.1,
                    px: 1.5,
                    color: isActive ? 'primary.main' : 'text.secondary',
                    bgcolor: isActive ? '#EFF6FF !important' : 'transparent',
                    '&:hover': {
                      bgcolor: isActive ? '#EFF6FF' : '#F8FAFC',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 36,
                      color: isActive ? 'primary.main' : '#64748B',
                    }}
                  >
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={label}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: isActive ? 600 : 500,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider />

      <Box sx={{ px: 2.5, py: 2 }}>
        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>
          Low-stock threshold: &lt; 10 units
        </Typography>
      </Box>
    </Box>
  );
};

const Sidebar = ({ mobileOpen, onClose }) => (
  <Box
    component="nav"
    sx={{ width: { lg: DRAWER_WIDTH }, flexShrink: { lg: 0 } }}
    aria-label="Main navigation"
  >
    {/* Mobile & tablet temporary drawer */}
    <Drawer
      variant="temporary"
      open={mobileOpen}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        display: { xs: 'block', lg: 'none' },
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          borderRight: '1px solid #E2E8F0',
        },
      }}
    >
      <SidebarContent onNavigate={onClose} />
    </Drawer>

    {/* Desktop permanent sidebar */}
    <Drawer
      variant="permanent"
      open
      sx={{
        display: { xs: 'none', lg: 'block' },
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          borderRight: '1px solid #E2E8F0',
        },
      }}
    >
      <SidebarContent />
    </Drawer>
  </Box>
);

export default Sidebar;
