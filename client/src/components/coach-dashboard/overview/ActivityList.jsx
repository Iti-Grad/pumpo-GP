import { Avatar, Typography, Box, useTheme } from '@mui/material';
import { ChevronRight, ChevronLeft } from '@mui/icons-material';
import { useLanguage } from '../../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const LOGS_TYPES = new Set(['workout', 'nutrition', 'log', 'checkin']);

const ActivityList = ({ activities }) => {
  const theme = useTheme();
  const { isRTL } = useLanguage();
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        maxHeight: 300,
        overflowY: 'auto',
        '&::-webkit-scrollbar': { width: 3 },
        '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
        '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 99 },
      }}
    >
      {activities.map((item, index) => (
        <Box
          key={index}
          onClick={() => {
            if (LOGS_TYPES.has(item.type)) {
              navigate('/coach/dashboard/logs', { state: { clientId: item.clientId, tab: item.type === 'nutrition' ? 'nutrition' : 'workout' } });
            } else if (item.type === 'payment') {
              navigate('/coach/dashboard/payments');
            }
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: 2,
            py: 1.4,
            cursor: (LOGS_TYPES.has(item.type) || item.type === 'payment') ? 'pointer' : 'default',
            flexDirection: isRTL ? 'row-reverse' : 'row',
            borderBottom: index < activities.length - 1 ? '1px solid' : 'none',
            borderColor: 'divider',
            transition: 'background-color 0.15s ease',
            '&:hover': {
              bgcolor: theme.palette.mode === 'dark'
                ? 'rgba(255,255,255,0.03)'
                : 'rgba(0,0,0,0.03)',
              '& .activity-chevron': { opacity: 1, transform: isRTL ? 'translateX(-3px)' : 'translateX(3px)' },
            },
          }}
        >
          {/* Avatar */}
          <Avatar
            sx={{
              width: 34,
              height: 34,
              flexShrink: 0,
              bgcolor: `${item.color || theme.palette.primary.main}20`,
              color: item.color || theme.palette.primary.main,
              fontSize: '0.65rem',
              fontWeight: 800,
              fontFamily: FONT,
              border: `1px solid ${item.color || theme.palette.primary.main}30`,
            }}
          >
            {(item.name || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
          </Avatar>

          {/* Text */}
          <Box sx={{ flex: 1, minWidth: 0, textAlign: isRTL ? 'right' : 'left' }}>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: '0.78rem',
                fontFamily: FONT,
                lineHeight: 1.2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {item.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, mt: 0.3, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
              <Typography sx={{ color: item.color || 'text.secondary', fontSize: '0.6rem', fontWeight: 800, fontFamily: FONT, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {item.detail}
              </Typography>
              <Box sx={{ width: 2, height: 2, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
              <Typography sx={{ color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>
                {item.time}
              </Typography>
            </Box>
          </Box>

          {/* Chevron */}
          <Box
            className="activity-chevron"
            sx={{
              flexShrink: 0,
              opacity: 0,
              transition: 'opacity 0.15s ease, transform 0.15s ease',
              color: 'text.disabled',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {isRTL
              ? <ChevronLeft sx={{ fontSize: 16 }} />
              : <ChevronRight sx={{ fontSize: 16 }} />}
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export default ActivityList;
