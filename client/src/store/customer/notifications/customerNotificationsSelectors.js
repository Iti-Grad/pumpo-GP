import useCustomerNotificationsStore from './customerNotificationsStore';

export const useNotifications = () =>
  useCustomerNotificationsStore((state) => state.notifications);

export const useUnreadCount = () =>
  useCustomerNotificationsStore((state) => state.unreadCount);

export const useNotificationsLoading = () =>
  useCustomerNotificationsStore((state) => state.isLoading);

export const useNotificationsError = () =>
  useCustomerNotificationsStore((state) => state.error);

export const useFetchNotifications = () =>
  useCustomerNotificationsStore((state) => state.fetchNotifications);

export const useMarkAsRead = () =>
  useCustomerNotificationsStore((state) => state.markAsRead);

export const useMarkAllAsRead = () =>
  useCustomerNotificationsStore((state) => state.markAllAsRead);

export const useAddNotification = () =>
  useCustomerNotificationsStore((state) => state.addNotification);