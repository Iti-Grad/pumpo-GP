import React from 'react';
import { Box, Typography, Card, CardContent, Chip, useTheme } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';
import { useLanguage } from '../../../context/LanguageContext';
const StatCard = ({ title, value, trend, progress, color }) => {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const primaryColor = color || theme.palette.primary.main;

  return (
    <Card sx={{
      borderRadius: 4,
      boxShadow: theme.palette.mode === 'light' ? '0 10px 30px rgba(0,0,0,0.04)' : 'none',
      border: theme.palette.mode === 'dark' ? '1px solid rgba(255,255,255,0.05)' : 'none',
      overflow: 'hidden',
      height: '100%',
      position: 'relative'
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', letterSpacing: 1 }}>
            {title.toUpperCase()}
          </Typography>
          {trend && (
            <Chip
              label={trend}
              size="small"
              icon={trend.startsWith('+') ? <TrendingUp sx={{ fontSize: 14 }} /> : <TrendingDown sx={{ fontSize: 14 }} />}
              sx={{
                bgcolor: trend.startsWith('+') ? 'rgba(198,241,53,0.15)' : trend.startsWith('-') ? 'error.light' : 'rgba(255,255,255,0.08)',
                color: trend.startsWith('+') ? '#C6F135' : trend.startsWith('-') ? 'error.dark' : 'text.secondary',
                fontWeight: 700,
                fontSize: '0.65rem',
                height: 20,
                '& .MuiChip-icon': { color: 'inherit' },
                direction: isRTL ? 'rtl' : 'ltr',
                padding: isRTL ? '0 8px 0 4px' : '0 4px 0 8px',
              }}
            />
          )}
        </Box>

        <Typography variant="h3" sx={{ fontWeight: 800, mb: 1 }}>
          {value}
        </Typography>

        {progress !== undefined && (
          <Box sx={{ mt: 2, height: 6, bgcolor: theme.palette.mode === 'light' ? '#f0f0f0' : 'rgba(255,255,255,0.05)', borderRadius: 3 }}>
            <Box
              sx={{
                width: `${progress}%`,
                height: '100%',
                bgcolor: primaryColor,
                borderRadius: 3,
                boxShadow: `0 0 10px ${primaryColor}40`
              }}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;
