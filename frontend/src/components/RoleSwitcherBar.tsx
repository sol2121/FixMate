import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import {
  colors,
  fontFamily,
  radii,
  roleConfig,
  typography,
  type WorkspaceRole,
} from '../theme/tokens';

type RoleSwitcherBarProps = {
  currentRole: WorkspaceRole;
  onSelectRole: (role: WorkspaceRole) => void;
  onOpenWelcome?: () => void;
};

const roles: WorkspaceRole[] = ['customer', 'technician', 'admin'];

export default function RoleSwitcherBar({
  currentRole,
  onSelectRole,
  onOpenWelcome,
}: RoleSwitcherBarProps) {
  const { width } = useWindowDimensions();
  const isCompact = width < 520;

  return (
    <View style={styles.wrapper} accessibilityRole="toolbar">
      <View style={styles.inner}>
        <View style={styles.leftGroup}>
          {onOpenWelcome && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Return to Welcome screen"
              hitSlop={6}
              onPress={onOpenWelcome}
              style={({ pressed }) => [
                styles.welcomePill,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.welcomePillText}>
                {isCompact ? '←' : '← Welcome'}
              </Text>
            </Pressable>
          )}
          <View style={styles.demoPill}>
            <View style={styles.demoDot} />
            <Text style={styles.demoText}>
              {isCompact ? 'DEMO' : 'FRONTEND DEMO'}
            </Text>
          </View>
        </View>

        <View style={styles.switcherGroup}>
          {roles.map((role) => {
            const config = roleConfig[role];
            const isActive = currentRole === role;

            return (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={`Switch to ${config.label} workspace`}
                key={role}
                onPress={() => onSelectRole(role)}
                style={({ pressed }) => [
                  styles.roleButton,
                  isActive && {
                    backgroundColor: config.softBg,
                    borderColor: config.accent,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.roleIcon}>{config.icon}</Text>
                <Text
                  style={[
                    styles.roleLabel,
                    isActive && {
                      color: config.accent,
                      fontWeight: '800',
                    },
                  ]}
                >
                  {isCompact ? config.shortLabel : config.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  inner: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    maxWidth: 1280,
    width: '100%',
  },
  leftGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  welcomePill: {
    alignItems: 'center',
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radii.pill,
    justifyContent: 'center',
    minHeight: 34,
    paddingHorizontal: 10,
  },
  welcomePillText: {
    color: colors.primary,
    fontFamily,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  demoPill: {
    alignItems: 'center',
    backgroundColor: colors.tealSoft,
    borderRadius: radii.pill,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  demoDot: {
    backgroundColor: colors.secondary,
    borderRadius: 4,
    height: 7,
    width: 7,
  },
  demoText: {
    color: colors.secondary,
    fontFamily,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  switcherGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  roleButton: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 5,
    minHeight: 36,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  roleIcon: {
    fontSize: 13,
  },
  roleLabel: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.caption,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
});
