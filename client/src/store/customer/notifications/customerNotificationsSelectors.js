import useCustomerNotificationsStore from './customerNotificationsStore';

export const useCustomerNotifications = () => useCustomerNotificationsStore((state) => state.notifications);
export const useIsLoadingNotifications = () => useCustomerNotificationsStore((state) => state.isLoading);
export const useUnreadCount = () => useCustomerNotificationsStore((state) =>
  state.notifications.filter((n) => !n.isRead).length
);

export const useFetchNotifications = () => useCustomerNotificationsStore((state) => state.fetchNotifications);
export const useMarkAsRead = () => useCustomerNotificationsStore((state) => state.markAsRead);
export const useMarkAllAsRead = () => useCustomerNotificationsStore((state) => state.markAllAsRead);