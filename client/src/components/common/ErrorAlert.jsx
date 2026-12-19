import { Alert, Button } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

const ErrorAlert = ({ message, onRetry, sx = {} }) => (
  <Alert
    severity="error"
    variant="outlined"
    sx={{
      borderRadius: 2,
      alignItems: 'center',
      bgcolor: '#FEF2F2',
      ...sx,
    }}
    action={
      onRetry ? (
        <Button
          color="error"
          size="small"
          startIcon={<RefreshIcon />}
          onClick={onRetry}
        >
          Retry
        </Button>
      ) : undefined
    }
  >
    {message}
  </Alert>
);

export default ErrorAlert;
