import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../store/auth/authSelectors';
import useCustomerNotificationsStore from '../store/customer/notifications/customerNotificationsStore';

const getNotificationRoute = (type, metadata, role) => {
  const isCoach    = role === 'Coach';
  const isCustomer = role === 'Customer';

  switch (type) {
    case 'WORKOUT_LOG_SUBMITTED':
    case 'NUTRITION_LOG_SUBMITTED':
    case 'LOG_UPDATED_BY_CLIENT':
      return isCoach ? '/coach/dashboard/check-ins' : null;

    case 'ADHERENCE_SCORE_SUBMITTED':
      return isCoach ? '/coach/dashboard/check-ins' : '/dashboard/overview';

    case 'PLAN_DELETED':
      if (metadata?.planType === 'nutrition') return isCoach ? '/coach/dashboard/nutrition' : '/dashboard/nutrition';
      return isCoach ? '/coach/dashboard/workouts' : '/dashboard/workouts';

    case 'WORKOUT_PLAN_ASSIGNED':
    case 'PLAN_UPDATED':
    case 'PLAN_REMINDER':
      return isCoach ? '/coach/dashboard/workouts' : '/dashboard/workouts';

    case 'NUTRITION_PLAN_ASSIGNED':
      return isCoach ? '/coach/dashboard/nutrition' : '/dashboard/nutrition';

    case 'SUBSCRIPTION_ACTIVATED':
    case 'SUBSCRIPTION_CHANGED':
    case 'SUBSCRIPTION_ENDING':
    case 'SUBSCRIPTION_ENDED':
      if (isCoach) return metadata?.customerId ? `/coach/dashboard/clients/${metadata.customerId}` : '/coach/dashboard/clients';
      return '/dashboard/payments';

    case 'COACH_LINK_REQUEST':
      return isCoach ? '/coach/dashboard/clients' : null;

    case 'COACH_ASSIGNED':
    case 'CLIENT_UNLINKED':
      return isCustomer ? '/dashboard/overview' : null;

    case 'CLIENT_PROFILE_UPDATED':
      return isCustomer ? '/dashboard/profile' : null;

    case 'CONNECTION_REQUEST':
    case 'CONNECTION_ACCEPTED':
    case 'POST_LIKED':
    case 'POST_COMMENTED':
      return '/community';

    default:
      return null;
  }
};

export function useNotificationPanel() {
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const user     = useUser();

  const notifications      = useCustomerNotificationsStore((s) => s.notifications);
  const unreadCount        = useCustomerNotificationsStore((s) => s.unreadCount);
  const isLoading          = useCustomerNotificationsStore((s) => s.isLoading);
  const error              = useCustomerNotificationsStore((s) => s.error);
  const markAsRead         = useCustomerNotificationsStore((s) => s.markAsRead);
  const markAllAsRead      = useCustomerNotificationsStore((s) => s.markAllAsRead);
  const fetchNotifications = useCustomerNotificationsStore((s) => s.fetchNotifications);

  const open = Boolean(anchorEl);

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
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