import type { ReactNode } from 'react';
import { router } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useI18n } from '../i18n';
import { colors, fontFamily, typography } from '../theme/tokens';

export function Screen({
  title,
  subtitle,
  onBack,
  backLabel,
  actions,
  children,
  scroll = true,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
}) {
  const { t } = useI18n();
  const header = (
    <View style={styles.header}>
      <View style={styles.headerCopy}>
        {(onBack || backLabel) && (
          <Pressable
            accessibilityRole="button"
            onPress={onBack ?? (() => router.back())}
            style={styles.back}
          >
            <Text style={styles.backText}>{backLabel ?? `← ${t('back')}`}</Text>
          </Pressable>
        )}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {actions}
    </View>
  );

  if (!scroll) {
    return (
      <View style={styles.root}>
        {header}
        <View style={styles.body}>{children}</View>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      style={styles.root}
    >
      {header}
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scroll: {
    padding: 16,
    paddingBottom: 32,
  },
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  headerCopy: {
    flex: 1,
  },
  back: {
    alignSelf: 'flex-start',
    minHeight: 36,
    justifyContent: 'center',
    marginBottom: 4,
  },
  backText: {
    color: colors.secondary,
    fontFamily,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  title: {
    color: colors.mainText,
    fontFamily,
    fontSize: typography.pageTitle,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.body,
    lineHeight: 22,
    marginTop: 6,
  },
});
