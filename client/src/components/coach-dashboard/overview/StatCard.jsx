import React from 'react';
import { Box, Typography, Card, CardContent, useTheme } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';
import { useLanguage } from '../../../context/LanguageContext';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const StatCard = ({ title, value, trend, progress, color, icon }) => {
  const theme = useTheme();
  const { isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = color || theme.palette.primary.main;

  const isPositive = typeof trend === 'string' && trend.startsWith('+');
  const isNegative = typeof trend === 'string' && trend.startsWith('-');
  const hasTrend = trend && trend !== '—';
  const trendColor = isPositive
    ? theme.palette.primary.main
    : isNegative
    ? theme.palette.error.main
    : theme.palette.text.secondary;

  return (
    <Card
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        height: '100%',
        position: 'relative',
        bgcolor: 'background.paper',
        boxShadow: 'none',
        transition: 'all 0.25s ease',
        '&:hover': {
          borderColor: `${accent}50`,
          boxShadow: `0 8px 28px ${accent}18`,
          transform: 'translateY(-3px)',
        },
        // accent stripe on the start edge
        '&::before': {
          content: '""',
          position: 'absolute',
          top: '12%',
          [isRTL ? 'right' : 'left']: 0,
          width: 3,
          height: '76%',
          bgcolor: accent,
          borderRadius: 99,
          opacity: 0.85,
          boxShadow: `0 0 12px ${accent}`,
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        {/* Header row: label + icon */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexDirection: isRTL ? 'row-reverse' : 'row',
            mb: 2,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 800,
              color: 'text.secondary',
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              fontSize: '0.58rem',
              fontFamily: FONT,
              lineHeight: 1,
            }}
          >
            {title}
          </Typography>

          {icon && (
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                bgcolor: isDark ? `${accent}18` : `${accent}22`,
                border: `1px solid ${accent}30`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: accent,
                flexShrink: 0,
              }}
            >
              {React.cloneElement(icon, { sx: { fontSize: 16 } })}
            </Box>
          )}
        </Box>

        {/* Value */}
        <Typography
          variant="h3"
          sx={{
            fontWeight: 900,
            fontFamily: FONT,
            lineHeight: 1,
            letterSpacing: -1,
            mb: hasTrend ? 1.5 : 0,
          }}
        >
          {value}
        </Typography>

        {/* Trend badge */}
        {hasTrend && (
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.4,
              px: 1,
              py: 0.35,
              borderRadius: 1,
              bgcolor: isDark ? `${trendColor}18` : `${trendColor}14`,
              border: `1px solid ${trendColor}25`,
              flexDirection: isRTL ? 'row-reverse' : 'row',
            }}
          >
            {isPositive && <TrendingUp sx={{ fontSize: 11, color: trendColor }} />}
            {isNegative && <TrendingDown sx={{ fontSize: 11, color: trendColor }} />}
            <Typography
              sx={{
                fontSize: '0.58rem',
                fontWeight: 900,
                color: trendColor,
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                fontFamily: FONT,
                lineHeight: 1,
              }}
            >
              {trend}
            </Typography>
          </Box>
        )}

      </CardContent>
    </Card>
  );
};

export default StatCard;
