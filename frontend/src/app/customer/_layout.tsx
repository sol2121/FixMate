import { Redirect, Slot, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import AppShell from '../../components/AppShell';
import { LanguageToggle } from '../../components/LanguageToggle';
import { useApp } from '../../context/AppContext';
import { colors, fontFamily } from '../../theme/tokens';

export default function CustomerLayout() {
  const { session, notifications } = useApp();
  const unread = notifications.filter((item) => !item.isRead).length;

  if (!session || session.role !== 'customer') {
    return <Redirect href="/login" />;
  }

  return (
    <AppShell
      role="customer"
      headerRight={
        <View style={styles.right}>
          <LanguageToggle />
          <Pressable
            accessibilityLabel={
              unread > 0
                ? `Notifications, ${unread} unread`
                : 'Notifications'
            }
            accessibilityRole="button"
            onPress={() => router.push('/customer/notifications')}
            style={styles.bell}
          >
            <Text>🔔</Text>
            {unread > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unread > 9 ? '9+' : unread}</Text>
              </View>
            )}
          </Pressable>
        </View>
      }
    >
      <Slot />
    </AppShell>
  );
}

const styles = StyleSheet.create({
  right: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  bell: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.error,
    borderRadius: 8,
    height: 16,
    justifyContent: 'center',
    minWidth: 16,
    position: 'absolute',
    right: -3,
    top: -3,
  },
  badgeText: {
    color: colors.white,
    fontFamily,
    fontSize: 9,
    fontWeight: '800',
  },
});
