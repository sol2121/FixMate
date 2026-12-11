import { useApp } from '../context/AppContext';
import type { ReactNode } from 'react';
import { router, usePathname } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../i18n';
import { navForRole } from '../navigation/routes';
import {
  colors,
  fontFamily,
  radii,
  roleConfig,
  shadows,
  typography,
  type WorkspaceRole,
} from '../theme/tokens';

type AppShellProps = {
  role: WorkspaceRole;
  headerRight?: ReactNode;
  children: ReactNode;
};

function isActive(pathname: string, href: string) {
  if (href === '/customer' || href === '/technician' || href === '/admin') {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AppShell({ role, headerRight, children }: AppShellProps) {
  const { t } = useI18n();
  const { signOut } = useApp();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isTablet = width >= 760 && !isDesktop;
  const items = navForRole(role);
  const roleMeta = roleConfig[role];

  const navButtons = items.map((item) => {
    const active = isActive(pathname, item.href);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        key={item.key}
        onPress={() => router.push(item.href)}
        style={({ pressed }) => [
          isDesktop ? styles.sideItem : styles.tabItem,
          active && (isDesktop ? styles.sideItemActive : styles.tabItemActive),
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.navIcon}>{item.icon}</Text>
        <Text
          numberOfLines={1}
          style={[
            isDesktop ? styles.sideLabel : styles.tabLabel,
            active && styles.navLabelActive,
          ]}
        >
          {t(item.labelKey)}
        </Text>
      </Pressable>
    );
  });

  return (
    <View style={styles.root}>
      <View style={[styles.body, isDesktop && styles.bodyDesktop]}>
        {isDesktop && (
          <View style={styles.sidebar} accessibilityRole="menu">
            <View style={styles.brandRow}>
              <View style={styles.logo}>
                <Text style={styles.logoIcon}>🔧</Text>
              </View>
              <View>
                <Text style={styles.brand}>{t('brand')}</Text>
                <Text style={styles.city}>{t('city')}</Text>
              </View>
            </View>
            <View
              style={[
                styles.roleCard,
                { backgroundColor: roleMeta.softBg, borderColor: roleMeta.border },
              ]}
            >
              <Text style={[styles.roleLabel, { color: roleMeta.accent }]}>
                {roleMeta.icon} {roleMeta.label}
              </Text>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {navButtons}
            </ScrollView>
          </View>
        )}
        <View style={styles.content}>
          <View
            style={[
              styles.topBar,
              { paddingTop: Math.max(insets.top, 12) },
            ]}
          >
            {!isDesktop && (
              <View style={styles.brandRow}>
                <View style={[styles.logo, styles.logoSmall]}>
                  <Text style={styles.logoIcon}>🔧</Text>
                </View>
                <View>
                  <Text style={styles.brandCompact}>{t('brand')}</Text>
                  <Text style={styles.city}>{roleMeta.label}</Text>
                </View>
              </View>
            )}
            {isDesktop && <Text style={styles.pageHint}>{t('city')}</Text>}
            <View style={styles.topActions}>
  {headerRight}
  <Pressable
    accessibilityRole="button"
    accessibilityLabel="Sign out"
    onPress={() => {
      signOut();
      router.replace('/');
    }}
    style={({ pressed }) => [
      styles.signOutButton,
      pressed && styles.pressed,
    ]}
  >
    <Text style={styles.signOutText}>Sign out</Text>
  </Pressable>
</View>
          </View>
          <Text style={styles.sampleBanner}>{t('sampleNotice')}</Text>
          <View style={[styles.slot, isTablet && styles.slotTablet]}>
            {children}
          </View>
        </View>
      </View>
      {!isDesktop && (
        <View
          style={[
            styles.tabBar,
            { paddingBottom: Math.max(insets.bottom, 8) },
          ]}
        >
          <ScrollView
            horizontal
            contentContainerStyle={styles.tabRow}
            showsHorizontalScrollIndicator={false}
          >
            {navButtons}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.background,
    flex: 1,
  },
  body: {
    flex: 1,
  },
  bodyDesktop: {
    flexDirection: 'row',
  },
  sidebar: {
    backgroundColor: colors.surface,
    borderRightColor: colors.border,
    borderRightWidth: 1,
    padding: 16,
    width: 248,
    ...shadows.card,
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  logo: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  logoSmall: {
    height: 36,
    width: 36,
  },
  logoIcon: {
    fontSize: 18,
  },
  brand: {
    color: colors.primary,
    fontFamily,
    fontSize: 18,
    fontWeight: '800',
  },
  brandCompact: {
    color: colors.primary,
    fontFamily,
    fontSize: 16,
    fontWeight: '800',
  },
  city: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.caption,
    fontWeight: '600',
  },
  roleCard: {
    borderRadius: radii.md,
    borderWidth: 1,
    marginBottom: 16,
    marginTop: 16,
    padding: 10,
  },
  roleLabel: {
    fontFamily,
    fontSize: typography.bodySmall,
    fontWeight: '800',
  },
  sideItem: {
    alignItems: 'center',
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 10,
  },
  sideItemActive: {
    backgroundColor: colors.primarySoft,
  },
  sideLabel: {
    color: colors.secondaryText,
    flex: 1,
    fontFamily,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  pageHint: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.bodySmall,
    fontWeight: '600',
  },
 topActions: {
  alignItems: 'center',
  flexDirection: 'row',
  gap: 10,
  marginLeft: 'auto',
},
signOutButton: {
  borderColor: colors.border,
  borderRadius: radii.md,
  borderWidth: 1,
  paddingHorizontal: 12,
  paddingVertical: 8,
},
signOutText: {
  color: colors.primary,
  fontFamily,
  fontSize: typography.bodySmall,
  fontWeight: '700',
},
  sampleBanner: {
    backgroundColor: colors.warningSoft,
    borderBottomColor: colors.warningBorder,
    borderBottomWidth: 1,
    color: colors.mainText,
    fontFamily,
    fontSize: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  slot: {
    flex: 1,
  },
  slotTablet: {
    alignSelf: 'center',
    maxWidth: 920,
    width: '100%',
  },
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
  },
  tabRow: {
    minWidth: '100%',
    paddingHorizontal: 6,
    paddingTop: 6,
  },
  tabItem: {
    alignItems: 'center',
    borderRadius: radii.md,
    minHeight: 52,
    minWidth: 76,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tabItemActive: {
    backgroundColor: colors.primarySoft,
  },
  tabLabel: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    textAlign: 'center',
  },
  navIcon: {
    fontSize: 16,
  },
  navLabelActive: {
    color: colors.primary,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.8,
  },
});
