import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  colors,
  fontFamily,
  MIN_TOUCH_TARGET,
  radii,
  typography,
} from '../theme/tokens';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
}) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[`button_${variant}`],
        isDisabled && styles.buttonDisabled,
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      {loading && (
        <ActivityIndicator
          color={
            variant === 'outline' || variant === 'ghost'
              ? colors.primary
              : colors.white
          }
          size="small"
        />
      )}
      <Text
        style={[
          styles.buttonText,
          styles[`buttonText_${variant}`],
          isDisabled && styles.buttonTextDisabled,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder,
  accessibilityLabel,
  onSubmit,
  showSearchButton = false,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  accessibilityLabel: string;
  onSubmit?: () => void;
  showSearchButton?: boolean;
}) {
  return (
    <View style={styles.searchRow}>
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          accessibilityLabel={accessibilityLabel}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          placeholder={placeholder}
          placeholderTextColor={colors.secondaryText}
          returnKeyType="search"
          style={styles.searchInput}
          value={value}
        />
        {value.length > 0 && (
          <Pressable
            accessibilityLabel="Clear search"
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => onChangeText('')}
            style={styles.clearButton}
          >
            <Text style={styles.clearButtonText}>×</Text>
          </Pressable>
        )}
      </View>
      {showSearchButton && onSubmit && (
        <Pressable
          accessibilityLabel="Search"
          accessibilityRole="button"
          onPress={onSubmit}
          style={({ pressed }) => [
            styles.searchActionBtn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.searchActionText}>Search</Text>
        </Pressable>
      )}
    </View>
  );
}

export function EmptyState({
  icon = '📋',
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon?: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
      {actionLabel && onAction && (
        <View style={styles.emptyAction}>
          <AppButton label={actionLabel} onPress={onAction} variant="outline" />
        </View>
      )}
    </View>
  );
}

export function ToastBanner({
  message,
  actionLabel,
  onAction,
  onDismiss,
}: {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
}) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.toast}>
      <Text style={styles.toastText}>{message}</Text>
      <View style={styles.toastActions}>
        {actionLabel && onAction && (
          <Pressable
            accessibilityRole="button"
            onPress={onAction}
            style={styles.toastActionBtn}
          >
            <Text style={styles.toastActionText}>{actionLabel}</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityLabel="Dismiss notification"
          accessibilityRole="button"
          onPress={onDismiss}
          style={styles.toastCloseBtn}
        >
          <Text style={styles.toastCloseText}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  button_primary: {
    backgroundColor: colors.primary,
  },
  button_secondary: {
    backgroundColor: colors.secondary,
  },
  button_outline: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderWidth: 1,
  },
  button_danger: {
    backgroundColor: colors.error,
  },
  button_ghost: {
    backgroundColor: colors.surfaceSubtle,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonText: {
    fontFamily,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  buttonText_primary: {
    color: colors.white,
  },
  buttonText_secondary: {
    color: colors.white,
  },
  buttonText_outline: {
    color: colors.primary,
  },
  buttonText_danger: {
    color: colors.white,
  },
  buttonText_ghost: {
    color: colors.mainText,
  },
  buttonTextDisabled: {
    color: colors.secondaryText,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    height: 52,
    paddingHorizontal: 14,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    color: colors.mainText,
    flex: 1,
    fontFamily,
    fontSize: typography.body,
    height: '100%',
    paddingVertical: 0,
  },
  clearButton: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  clearButtonText: {
    color: colors.secondaryText,
    fontSize: 22,
  },
  searchActionBtn: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  searchActionText: {
    color: colors.white,
    fontFamily,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 28,
  },
  emptyIcon: {
    fontSize: 30,
    marginBottom: 8,
  },
  emptyTitle: {
    color: colors.mainText,
    fontFamily,
    fontSize: typography.subtitle,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyMessage: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    marginTop: 6,
    maxWidth: 380,
    textAlign: 'center',
  },
  emptyAction: {
    marginTop: 16,
  },
  toast: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  toastText: {
    color: colors.white,
    flex: 1,
    fontFamily,
    fontSize: typography.bodySmall,
    fontWeight: '600',
  },
  toastActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  toastActionBtn: {
    backgroundColor: colors.secondary,
    borderRadius: radii.sm,
    justifyContent: 'center',
    minHeight: 34,
    paddingHorizontal: 12,
  },
  toastActionText: {
    color: colors.white,
    fontFamily,
    fontSize: typography.caption,
    fontWeight: '800',
  },
  toastCloseBtn: {
    alignItems: 'center',
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  toastCloseText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
