import { Box, Button, Card, CardContent, Grid2, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import CsvUploadCard from '../components/inventory/CsvUploadCard';

const FORMAT_RULES = [
  'Header row must include: product_name, sku, category, stock_qty',
  'Duplicate SKUs inside the file are deduplicated case-insensitively (first valid row kept)',
  'Existing SKUs in PostgreSQL are skipped safely — never overwritten or deleted',
  'Stock quantity must be a whole number greater than or equal to 0',
  'Leading and trailing whitespace is trimmed automatically from all columns',
  'Maximum upload size is 5 MB (.csv files only)',
];

const UploadPage = ({ onDataChanged, onNotify }) => {
  const navigate = useNavigate();

  return (
    <Box>
      <PageHeader
        title="CSV Import"
        subtitle="Upload product spreadsheets securely with built-in validation and duplicate protection."
        actions={
          <Button
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate('/inventory')}
          >
            View Inventory
          </Button>
        }
      />

      <CsvUploadCard
        onUploadSuccess={() => {
          if (onDataChanged) onDataChanged();
        }}
        onNotify={onNotify}
      />

      <Grid2 container spacing={2.5}>
        <Grid2 size={{ xs: 12, md: 7 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Validation &amp; Duplicate Handling Rules
              </Typography>
              <Stack spacing={1.25}>
                {FORMAT_RULES.map((rule) => (
                  <Box key={rule} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                    <CheckCircleOutlineIcon
                      fontSize="small"
                      sx={{ color: 'primary.main', mt: 0.15, flexShrink: 0 }}
                    />
                    <Typography variant="body2" sx={{ color: '#334155' }}>
                      {rule}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Example CSV Structure
              </Typography>
              <Box
                component="pre"
                sx={{
                  m: 0,
                  p: 2,
                  borderRadius: 2,
                  bgcolor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  overflowX: 'auto',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  fontSize: '0.8rem',
                  lineHeight: 1.65,
                  color: '#1E293B',
                }}
              >
{`product_name,sku,category,stock_qty
Wireless Mouse,SKU-1001,Electronics,45
Steel Bottle,SKU-2040,Kitchen,6
Wireless Mouse,SKU-1001,Electronics,45`}
              </Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1.5 }}>
                In the example above, the third row shares SKU-1001 and is automatically removed as
                a duplicate while keeping the first occurrence.
              </Typography>
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>
    </Box>
  );
};

export default UploadPage;
