import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  Menu,
  Avatar,
  Divider,
  Badge,
  Skeleton,
} from '@mui/material';
import { NotificationsNoneOutlined as NotificationsNoneIcon } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { useNotificationPanel } from '../../hooks/useNotificationPanel';

const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  const diffMs   = Date.now() - new Date(dateString).getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHrs  = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHrs / 24);
  if (diffMins < 1)  return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHrs  < 24) return `${diffHrs}h ago`;
  if (diffDays <  7) return `${diffDays}d ago`;
  return new Date(dateString).toLocaleDateString();
};

export default function NotificationPanel({ t, iconBtnSx }) {
  const { isRTL } = useLanguage();
  const {
    anchorEl, open, user,
    notifications, unreadCount, isLoading, error,
    handleOpen, handleClose, handleNotifClick, markAllAsRead,
  } = useNotificationPanel();

  if (!user) return null;

  return (
    <Box sx={{ position: 'relative', display: { xs: 'none', sm: 'block' } }}>
      <Tooltip title={t('navbar.tooltips.notifications')}>
        <IconButton onClick={handleOpen} sx={iconBtnSx}>
          <Badge
            badgeContent={unreadCount}
            color="primary"
            sx={{
              '& .MuiBadge-badge': {
                backgroundColor: 'primary.main',
                color: '#0A0A0A',
                fontWeight: 800,
                fontSize: '0.65rem',
                fontFamily: '"Barlow Condensed", sans-serif',
                boxShadow: '0 0 6px rgba(198,241,53,0.8)',
              },
            }}
          >
            <NotificationsNoneIcon sx={{ fontSize: '1rem' }} />
          </Badge>
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: isRTL ? 'left' : 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: isRTL ? 'left' : 'right', vertical: 'bottom' }}
        PaperProps={{
          sx: {
            mt: 1.5,
            border: '1px solid rgba(198,241,53,0.15)',
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            width: 320,
            maxHeight: 400,
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {/* ── Header ── */}
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 800, fontFamily: '"Barlow Condensed", sans-serif', letterSpacing: 1, textTransform: 'uppercase' }}
          >
            {t('navbar.tooltips.notifications')}
          </Typography>

          {unreadCount > 0 && (
            <Typography
              variant="caption"
              onClick={markAllAsRead}
              sx={{
                color: 'primary.main',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: '"Barlow Condensed", sans-serif',
                textTransform: 'uppercase',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              {t('notifications.mark_all_read')}
            </Typography>
          )}
        </Box>

        <Divider sx={{ opacity: 0.1 }} />

        {/* ── Body ── */}
        <Box sx={{ overflowY: 'auto', flex: 1, maxHeight: 300 }}>
          {isLoading ? (
            <LoadingSkeleton />
          ) : error ? (
            <StateMessage color="error.main" text={t('notifications.error')} />
          ) : notifications.length === 0 ? (
            <StateMessage color="text.secondary" text={t('notifications.empty')} />
          ) : (
            notifications.map((notif) => (
              <NotifItem
                key={notif._id}
                notif={notif}
                onClick={handleNotifClick}
              />
            ))
          )}
        </Box>
      </Menu>
    </Box>
  );
}

/* ── Sub-components ────────────────────────────────────────── */

function LoadingSkeleton() {
  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {[0, 1, 2].map((i) => (
        <Box key={i} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <Skeleton variant="circular" width={32} height={32} sx={{ flexShrink: 0, bgcolor: 'rgba(255,255,255,0.06)' }} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="80%" height={14} sx={{ bgcolor: 'rgba(255,255,255,0.06)' }} />
            <Skeleton variant="text" width="50%" height={12} sx={{ bgcolor: 'rgba(255,255,255,0.04)', mt: 0.5 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function StateMessage({ color, text }) {
  return (
    <Box sx={{ p: 3, textAlign: 'center' }}>
      <Typography
        variant="caption"
        sx={{ color, fontFamily: '"Cairo", "Barlow Condensed", sans-serif', fontWeight: 600 }}
      >
        {text}
      </Typography>
    </Box>
  );
}

function NotifItem({ notif, onClick }) {
  const sender     = notif.senderId;
  const senderName = typeof sender === 'object' && sender
    ? sender.fullName || sender.username
    : 'System';
  const senderAvatar = typeof sender === 'object' && sender ? sender.avatar : '';
  const isUnread   = !notif.isRead;

  return (
    <Box
      onClick={() => onClick(notif)}
      sx={{
        display: 'flex',
        gap: 1.5,
        p: 2,
        cursor: 'pointer',
        transition: 'background-color 0.2s ease, border-color 0.2s ease',
        borderBottom: (theme) =>
          `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)'}`,
        borderLeft: isUnread ? '3px solid #C6F135' : '3px solid transparent',
        bgcolor: (theme) =>
          isUnread
            ? theme.palette.mode === 'dark' ? 'rgba(198,241,53,0.07)' : 'rgba(139,180,0,0.12)'
            : 'transparent',
        '&:hover': {
          bgcolor: (theme) =>
            isUnread
              ? theme.palette.mode === 'dark' ? 'rgba(198,241,53,0.13)' : 'rgba(139,180,0,0.2)'
              : theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)',
        },
      }}
    >
      <Avatar
        src={senderAvatar}
        sx={{
          width: 32, height: 32,
          bgcolor: 'primary.main',
          color: '#0A0A0A',
          fontSize: '0.8rem',
          fontWeight: 800,
          fontFamily: '"Barlow Condensed", sans-serif',
        }}
      >
        {senderName.charAt(0).toUpperCase()}
      </Avatar>

      <Box sx={{ flex: 1 }}>
        <Typography
          variant="body2"
          sx={{
            fontSize: '0.78rem',
            fontWeight: isUnread ? 700 : 500,
            color: isUnread ? 'text.primary' : 'text.secondary',
            lineHeight: 1.3,
            fontFamily: '"Cairo", sans-serif',
          }}
        >
          {notif.title ? `${notif.title}: ${notif.message}` : notif.message}
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
          <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.disabled', fontWeight: 600 }}>
            {formatRelativeTime(notif.createdAt)}
          </Typography>
          {isUnread && (
            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main' }} />
          )}
        </Box>
      </Box>
    </Box>
  );
}
