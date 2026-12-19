import { Box, Card, CardContent, Grid2, Skeleton, Typography } from '@mui/material';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { formatNumber } from '../../utils/formatters';

const CARD_DEFINITIONS = [
  {
    key: 'totalProducts',
    title: 'Total Products',
    subtitle: 'Unique SKUs in inventory',
    icon: Inventory2OutlinedIcon,
    iconBg: '#EFF6FF',
    iconColor: '#2563EB',
  },
  {
    key: 'totalCategories',
    title: 'Total Categories',
    subtitle: 'Active product categories',
    icon: CategoryOutlinedIcon,
    iconBg: '#EEF2FF',
    iconColor: '#4F46E5',
  },
  {
    key: 'totalStockQuantity',
    title: 'Total Stock Quantity',
    subtitle: 'Combined units on hand',
    icon: LayersOutlinedIcon,
    iconBg: '#F0FDF4',
    iconColor: '#16A34A',
  },
  {
    key: 'lowStockProducts',
    title: 'Low Stock Products',
    subtitle: 'Items with quantity below 10',
    icon: WarningAmberRoundedIcon,
    iconBg: '#FEF3C7',
    iconColor: '#D97706',
    highlightWhenPositive: true,
  },
];

const StatsCards = ({ stats, loading }) => (
  <Grid2 container spacing={2.5} sx={{ mb: 3 }}>
    {CARD_DEFINITIONS.map((card) => {
      const Icon = card.icon;
      const value = stats?.[card.key] ?? 0;
      const isAlert = card.highlightWhenPositive && value > 0;

      return (
        <Grid2 key={card.key} size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card
            sx={{
              height: '100%',
              borderColor: isAlert ? '#FDE68A' : 'divider',
              transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
              '&:hover': {
                boxShadow: '0 4px 12px -2px rgba(15, 23, 42, 0.06)',
              },
            }}
          >
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{ color: 'text.secondary', fontWeight: 500, mb: 0.75 }}
                  >
                    {card.title}
                  </Typography>
                  {loading ? (
                    <Skeleton variant="text" width={88} height={40} />
                  ) : (
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 700,
                        color: isAlert ? '#B45309' : '#0F172A',
                        lineHeight: 1.2,
                      }}
                    >
                      {formatNumber(value)}
                    </Typography>
                  )}
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mt: 0.75 }}>
                    {card.subtitle}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 2.5,
                    bgcolor: card.iconBg,
                    color: card.iconColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid2>
      );
    })}
  </Grid2>
);

export default StatsCards;
