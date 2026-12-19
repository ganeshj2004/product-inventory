import { Alert, Snackbar } from '@mui/material';

const NotificationSnackbar = ({ open, message, severity = 'info', onClose }) => (
  <Snackbar
    open={open}
    autoHideDuration={5000}
    onClose={onClose}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
  >
    <Alert
      onClose={onClose}
      severity={severity}
      variant="filled"
      sx={{
        width: '100%',
        borderRadius: 2,
        boxShadow: '0 8px 20px -6px rgba(15, 23, 42, 0.25)',
      }}
    >
      {message}
    </Alert>
  </Snackbar>
);

export default NotificationSnackbar;
