import { useState } from 'react';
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
  Button,
} from '@mui/material';
import { NotificationsNoneOutlined as NotificationsNoneIcon } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { useNotificationPanel } from '../../hooks/useNotificationPanel';
import { useConnectionActions, useConnectionStatus } from '../../store/connections/connectionSelectors';
import toast from 'react-hot-toast';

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

export default function NotificationPanel({ iconBtnSx }) {
  const { t, isRTL } = useLanguage();
  const {
    anchorEl, open, user,
    notifications, unreadCount, isLoading, error,
    handleOpen, handleClose, handleNotifClick, markAllAsRead,
  } = useNotificationPanel();
  const connectionActions = useConnectionActions();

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
            maxHeight: 440,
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
        <Box sx={{ overflowY: 'auto', flex: 1, maxHeight: 360 }}>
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
                connectionActions={connectionActions}
                t={t}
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
          <Skeleton variant="circular" width={32} height={32} sx={{ flexShrink: 0 }} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="80%" height={14} />
            <Skeleton variant="text" width="50%" height={12} sx={{ mt: 0.5 }} />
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

function NotifItem({ notif, onClick, connectionActions, t }) {
  const sender       = notif.senderId;
  // Prefer metadata.requesterId (explicitly set at notification creation) over sender._id
  // to avoid any ObjectId serialisation edge cases from the socket payload.
  const senderId     = notif.metadata?.requesterId
    ?? (typeof sender === 'object' && sender ? sender._id?.toString() : null);
  const senderName   = typeof sender === 'object' && sender ? (sender.fullName || sender.username) : 'System';
  const senderAvatar = typeof sender === 'object' && sender ? sender.avatar : '';
  const isUnread     = !notif.isRead;

  const isConnectionRequest = notif.type === 'CONNECTION_REQUEST';

  // Live connection status — when acceptRequest/rejectRequest calls fetchAll(),
  // this updates from 'pending_received' to 'connected'/'none', hiding buttons
  // permanently even after panel close/reopen (unlike local actionDone state).
  const connectionStatus = useConnectionStatus(senderId);
  const requestStillPending = isConnectionRequest && senderId && connectionStatus === 'pending_received';

  const [busy, setBusy] = useState(false);

  const handleConnectionAction = async (action) => {
    if (!requestStillPending || busy) return;
    setBusy(true);
    try {
      await action(senderId);
      onClick(notif);
    } catch (err) {
      toast.error(err?.response?.data?.message || t('connections.actions.action_failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box
      onClick={isConnectionRequest ? undefined : () => onClick(notif)}
      sx={{
        display: 'flex',
        gap: 1.5,
        p: 1.5,
        cursor: isConnectionRequest ? 'default' : 'pointer',
        transition: 'all 0.2s ease',
        borderBottom: (theme) =>
          `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)'}`,
        borderInlineStart: isUnread ? '3px solid #C6F135' : '3px solid transparent',
        bgcolor: isUnread ? 'rgba(198,241,53,0.06)' : 'transparent',
        color: isUnread ? 'text.primary' : 'text.secondary',
        '&:hover': !isConnectionRequest ? {
          bgcolor: isUnread ? 'rgba(198,241,53,0.10)' : 'rgba(198,241,53,0.04)',
          borderInlineStartColor: '#C6F135',
          color: 'text.primary',
        } : {},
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
          flexShrink: 0,
        }}
      >
        {senderName.charAt(0).toUpperCase()}
      </Avatar>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="body2"
          sx={{
            fontSize: '0.78rem',
            fontWeight: isUnread ? 700 : 500,
            color: 'inherit',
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
            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main', flexShrink: 0 }} />
          )}
        </Box>

        {requestStillPending && (
          <Box sx={{ display: 'flex', gap: 0.75, mt: 1 }}>
            <Button
              size="small"
              variant="contained"
              color="primary"
              disabled={busy}
              onClick={() => handleConnectionAction(connectionActions.acceptRequest)}
              sx={{ fontSize: 10, px: 1.25, py: 0.4, borderRadius: 1.5, minWidth: 0, color: 'primary.contrastText', fontWeight: 700 }}
            >
              {t('connections.actions.accept')}
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              disabled={busy}
              onClick={() => handleConnectionAction(connectionActions.rejectRequest)}
              sx={{ fontSize: 10, px: 1.25, py: 0.4, borderRadius: 1.5, minWidth: 0, fontWeight: 700 }}
            >
              {t('connections.actions.reject')}
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}
