import { router } from 'expo-router';
import NotificationsScreen from '../../screens/NotificationsScreen';
import { useApp } from '../../context/AppContext';

export default function CustomerNotificationsRoute() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
  } = useApp();

  return (
    <NotificationsScreen
      notifications={notifications}
      onBack={() => router.back()}
      onMarkRead={markNotificationRead}
      onMarkAllRead={markAllNotificationsRead}
      onDismiss={dismissNotification}
      onOpenTracking={(requestId) =>
        router.push({
          pathname: '/customer/requests/[id]',
          params: { id: requestId },
        })
      }
    />
  );
}
