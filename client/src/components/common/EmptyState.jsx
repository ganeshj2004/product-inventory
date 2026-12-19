import { Box, Button, Typography } from '@mui/material';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';

const EmptyState = ({
  icon: Icon = Inventory2OutlinedIcon,
  title = 'No products found',
  description = 'Upload a CSV file or adjust your active filters to see inventory records.',
  actionLabel,
  onAction,
}) => (
  <Box
    sx={{
      py: 7,
      px: 3,
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 1.5,
    }}
  >
    <Box
      sx={{
        width: 56,
        height: 56,
        borderRadius: '50%',
        bgcolor: '#EFF6FF',
        color: 'primary.main',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 0.5,
      }}
    >
      <Icon sx={{ fontSize: 28 }} />
    </Box>
    <Typography variant="h6" sx={{ fontWeight: 600 }}>
      {title}
    </Typography>
    <Typography variant="body2" sx={{ maxWidth: 420 }}>
      {description}
    </Typography>
    {actionLabel && onAction && (
      <Button variant="outlined" size="small" onClick={onAction} sx={{ mt: 1 }}>
        {actionLabel}
      </Button>
    )}
  </Box>
);

export default EmptyState;
