import { useThemedStyles } from '../theme/ThemeContext';
import { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {
  DemoNotification,
  DemoNotificationType,
} from '../data/demoNotifications';

type NotificationsScreenProps = {
  notifications: DemoNotification[];
  onBack: () => void;
  onMarkRead: (notificationId: string) => void;
  onMarkAllRead: () => void;
  onDismiss: (notificationId: string) => void;
  onOpenTracking: (requestId: string) => void;
};

type NotificationFilter = 'All' | 'Unread';

const notificationIcons: Record<DemoNotificationType, string> = {
  service_request: '▤',
  technician_accepted: '✓',
  status_change: '↻',
  service_completed: '✓',
  announcement: '✦',
};

function formatNotificationDate(value: string) {
  const date = new Date(value);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function NotificationCard({
  notification,
  onSelect,
  onMarkRead,
  onDismiss,
}: {
  notification: DemoNotification;
  onSelect: () => void;
  onMarkRead: () => void;
  onDismiss: () => void;
}) {
  const styles = useThemedStyles(baseStyles);
  const icon = notificationIcons[notification.type];

  return (
    <View
      style={[
        styles.notificationCard,
        !notification.isRead && styles.notificationCardUnread,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${notification.title}. ${notification.message}`}
        onPress={onSelect}
        style={({ pressed }) => [
          styles.notificationContent,
          pressed && styles.pressed,
        ]}
      >
        <View
          style={[
            styles.iconWrap,
            !notification.isRead && styles.iconWrapUnread,
          ]}
        >
          <Text style={styles.iconText}>{icon}</Text>
        </View>
        <View style={styles.notificationCopy}>
          <View style={styles.titleRow}>
            <Text style={styles.notificationTitle}>{notification.title}</Text>
            {!notification.isRead && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notificationMessage}>{notification.message}</Text>
          {notification.relatedRequestId && (
            <Text style={styles.relatedRequest}>
              Track request {notification.relatedRequestId} →
            </Text>
          )}
          <Text style={styles.timestamp}>
            {formatNotificationDate(notification.createdAt)} · demo
          </Text>
        </View>
      </Pressable>

      <View style={styles.cardActions}>
        {notification.isRead ? (
          <Text style={styles.readLabel}>Read</Text>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Mark ${notification.title} as read`}
            onPress={onMarkRead}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.markReadText}>Mark as read</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Dismiss ${notification.title}`}
          onPress={onDismiss}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.dismissText}>Dismiss</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function NotificationsScreen({
  notifications,
  onBack,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
  onOpenTracking,
}: NotificationsScreenProps) {
  const styles = useThemedStyles(baseStyles);
  const [filter, setFilter] = useState<NotificationFilter>('All');
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;

  const filteredNotifications = useMemo(
    () =>
      filter === 'Unread'
        ? notifications.filter((notification) => !notification.isRead)
        : notifications,
    [filter, notifications],
  );

  const selectNotification = (notification: DemoNotification) => {
    if (!notification.isRead) {
      onMarkRead(notification.id);
    }

    if (notification.relatedRequestId) {
      onOpenTracking(notification.relatedRequestId);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
            <Text style={styles.brand}>Fix-Mate</Text>
          </View>

          <Text style={styles.eyebrow}>UPDATES · DEMO</Text>
          <View style={styles.pageTitleRow}>
            <View style={styles.pageTitleCopy}>
              <Text style={styles.title}>Notifications</Text>
              <Text style={styles.unreadCount}>
                {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: unreadCount === 0 }}
              disabled={unreadCount === 0}
              onPress={onMarkAllRead}
              style={({ pressed }) => [
                styles.markAllButton,
                unreadCount === 0 && styles.markAllButtonDisabled,
                pressed && unreadCount > 0 && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.markAllText,
                  unreadCount === 0 && styles.markAllTextDisabled,
                ]}
              >
                Mark all read
              </Text>
            </Pressable>
          </View>

          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerTitle}>
              Simulated notifications
            </Text>
            <Text style={styles.disclaimerText}>
              These fictional updates are for demonstration only. No push
              notifications are connected, and read or dismissed changes are
              temporary.
            </Text>
          </View>

          <View style={styles.filters}>
            {(['All', 'Unread'] as const).map((filterOption) => {
              const isSelected = filter === filterOption;
              const count =
                filterOption === 'All' ? notifications.length : unreadCount;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  key={filterOption}
                  onPress={() => setFilter(filterOption)}
                  style={[
                    styles.filterButton,
                    isSelected && styles.filterButtonSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      isSelected && styles.filterTextSelected,
                    ]}
                  >
                    {filterOption} · {count}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {filteredNotifications.length > 0 ? (
            <View style={styles.notificationList}>
              {filteredNotifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  onSelect={() => selectNotification(notification)}
                  onMarkRead={() => onMarkRead(notification.id)}
                  onDismiss={() => onDismiss(notification.id)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconWrap}>
                <Text style={styles.emptyIcon}>✓</Text>
              </View>
              <Text style={styles.emptyTitle}>
                {filter === 'Unread'
                  ? 'You’re all caught up'
                  : 'No notifications yet'}
              </Text>
              <Text style={styles.emptyMessage}>
                {filter === 'Unread'
                  ? 'There are no unread demo notifications right now.'
                  : 'Fictional demo notifications will appear here.'}
              </Text>
              {filter === 'Unread' && notifications.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setFilter('All')}
                  style={({ pressed }) => [
                    styles.showAllButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.showAllText}>Show all notifications</Text>
                </Pressable>
              )}
            </View>
          )}

          <Text style={styles.footer}>
            Selecting an update opens simulated tracking only. Request data and
            notification changes are not saved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const colors = {
  background: '#FAF8FF',
  navy: '#173B57',
  teal: '#007B67',
  white: '#FFFFFF',
  paleLavender: '#E8EAFE',
  paleTeal: '#E8F6F2',
  border: '#E2E8F0',
  slate100: '#F1F5F9',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
} as const;

const baseStyles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  container: {
    maxWidth: 720,
    paddingTop: 16,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 27,
  },
  backButton: {
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  backText: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  brand: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
  eyebrow: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  pageTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  pageTitleCopy: {
    flex: 1,
  },
  title: {
    color: colors.navy,
    fontSize: 27,
    fontWeight: '800',
  },
  unreadCount: {
    color: colors.slate500,
    fontSize: 12,
    marginTop: 3,
  },
  markAllButton: {
    backgroundColor: colors.paleTeal,
    borderRadius: 9,
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  markAllButtonDisabled: {
    backgroundColor: colors.slate100,
  },
  markAllText: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '700',
  },
  markAllTextDisabled: {
    color: colors.slate400,
  },
  disclaimer: {
    backgroundColor: colors.paleLavender,
    borderRadius: 14,
    marginTop: 16,
    padding: 14,
  },
  disclaimerTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  disclaimerText: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
    marginTop: 18,
  },
  filterButton: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  filterButtonSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  filterText: {
    color: colors.slate600,
    fontSize: 12,
    fontWeight: '600',
  },
  filterTextSelected: {
    color: colors.white,
  },
  notificationList: {
    gap: 10,
  },
  notificationCard: {
    backgroundColor: colors.slate100,
    borderColor: colors.border,
    borderRadius: 15,
    borderWidth: 1,
    overflow: 'hidden',
    padding: 13,
  },
  notificationCardUnread: {
    backgroundColor: colors.white,
    borderColor: '#B8E1D6',
  },
  notificationContent: {
    alignItems: 'flex-start',
    flexDirection: 'row',
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    height: 42,
    justifyContent: 'center',
    marginRight: 11,
    width: 42,
  },
  iconWrapUnread: {
    backgroundColor: colors.paleTeal,
  },
  iconText: {
    color: colors.teal,
    fontSize: 20,
    fontWeight: '800',
  },
  notificationCopy: {
    flex: 1,
  },
  titleRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
  },
  notificationTitle: {
    color: colors.navy,
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 19,
  },
  unreadDot: {
    backgroundColor: colors.teal,
    borderRadius: 4,
    height: 8,
    marginLeft: 7,
    marginTop: 5,
    width: 8,
  },
  notificationMessage: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  relatedRequest: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 16,
    marginTop: 7,
  },
  timestamp: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 7,
  },
  cardActions: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 11,
    paddingTop: 8,
  },
  actionButton: {
    marginLeft: 17,
    paddingVertical: 4,
  },
  markReadText: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '700',
  },
  dismissText: {
    color: colors.slate500,
    fontSize: 11,
    fontWeight: '600',
  },
  readLabel: {
    color: colors.slate500,
    fontSize: 11,
    marginRight: 'auto',
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingVertical: 30,
  },
  emptyIconWrap: {
    alignItems: 'center',
    backgroundColor: colors.paleTeal,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  emptyIcon: {
    color: colors.teal,
    fontSize: 22,
    fontWeight: '800',
  },
  emptyTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 10,
  },
  emptyMessage: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    textAlign: 'center',
  },
  showAllButton: {
    backgroundColor: colors.navy,
    borderRadius: 10,
    marginTop: 14,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  showAllText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  footer: {
    color: colors.slate500,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 18,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
