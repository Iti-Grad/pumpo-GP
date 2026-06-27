import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../store/auth/authSelectors';
import useNotificationStore from '../store/coach/notifications/notificationStore';

const getNotificationRoute = (type, metadata, role) => {
  const isCoach = role === 'Coach';
  const isCustomer = role === 'Customer';

  switch (type) {
    case 'WORKOUT_LOG_SUBMITTED':
    case 'NUTRITION_LOG_SUBMITTED':
    case 'LOG_UPDATED_BY_CLIENT':
      return isCoach ? '/coach/dashboard/check-ins' : null;

    case 'ADHERENCE_SCORE_SUBMITTED':
      return isCoach ? '/coach/dashboard/check-ins' : '/dashboard/overview';

    case 'WORKOUT_PLAN_ASSIGNED':
    case 'PLAN_UPDATED':
    case 'PLAN_DELETED':
    case 'PLAN_REMINDER':
      return isCoach ? '/coach/dashboard/workouts' : '/dashboard/workouts';

    case 'NUTRITION_PLAN_ASSIGNED':
      return isCoach ? '/coach/dashboard/nutrition' : '/dashboard/nutrition';

    case 'COACH_LINK_REQUEST':
      return isCoach ? '/coach/dashboard/clients' : null;

    case 'COACH_ASSIGNED':
    case 'CLIENT_UNLINKED':
      return isCustomer ? '/dashboard/overview' : null;

    case 'CLIENT_PROFILE_UPDATED':
      return isCustomer ? '/dashboard/profile' : null;

    case 'CONNECTION_REQUEST':
    case 'CONNECTION_ACCEPTED':
      return '/community';

    default:
      return null;
  }
};

export function useNotificationPanel() {
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const user = useUser();

  const notifications = useNotificationStore((s) => s.notifications);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const isLoading = useNotificationStore((s) => s.isLoading);
  const error = useNotificationStore((s) => s.error);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);

  const open = Boolean(anchorEl);

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
    // Re-fetch on every open so missed socket events (brief disconnects) don't
    // leave stale notifications showing Accept/Reject for deleted connections.
    fetchNotifications();
  };
  const handleClose = () => setAnchorEl(null);

  const handleNotifClick = (notif) => {
    if (!notif.isRead) markAsRead(notif._id);
    const route = getNotificationRoute(notif.type, notif.metadata, user?.role);
    if (route) {
      handleClose();
      navigate(route);
    }
  };

  return {
    anchorEl,
    open,
    user,
    notifications,
    unreadCount,
    isLoading,
    error,
    handleOpen,
    handleClose,
    handleNotifClick,
    markAllAsRead,
  };
}
