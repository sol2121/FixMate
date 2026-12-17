import { router } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LanguageToggle } from '../components/LanguageToggle';
import { AppButton } from '../components/FormControls';
import { useI18n } from '../i18n';
import { colors, fontFamily, radii, shadows, typography } from '../theme/tokens';

export default function WelcomeRoute() {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 },
      ]}
      style={styles.root}
    >
      <View style={[styles.page, isWide && styles.pageWide]}>
        <View style={styles.top}>
          <View style={styles.brandRow}>
            <View style={styles.logo}>
              <Text style={styles.logoIcon}>🔧</Text>
            </View>
            <View>
              <Text style={styles.brand}>{t('brand')}</Text>
              <Text style={styles.city}>{t('city')}</Text>
            </View>
          </View>
          <LanguageToggle />
        </View>

        <View style={[styles.hero, isWide && styles.heroWide]}>
          <View style={styles.heroCopy}>
            <Text style={styles.kicker}>{t('city')}</Text>
            <Text style={styles.title}>{t('heroTitle')}</Text>
            <Text style={styles.support}>{t('heroSupport')}</Text>
            <View style={styles.actions}>
              <AppButton label={t('login')} onPress={() => router.push('/login')} />
              <AppButton
                label={t('createAccount')}
                onPress={() => router.push('/register')}
                variant="secondary"
              />
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/admin-login')}
            >
              <Text style={styles.adminLink}>Admin login</Text>
            </Pressable>
          </View>
          <View style={styles.artCard}>
            <Text style={styles.artIcon}>🏠</Text>
            <Text style={styles.artTitle}>Household repair, locally</Text>
            <Text style={styles.artBody}>
              Safe guidance first. A qualified technician when the job should
              not be a DIY repair.
            </Text>
          </View>
        </View>

        <View style={[styles.highlights, isWide && styles.highlightsWide]}>
          {[
            { icon: '📘', text: t('highlightGuides') },
            { icon: '✅', text: t('highlightTechs') },
            { icon: '💵', text: t('highlightPricing') },
          ].map((item) => (
            <View key={item.text} style={styles.highlight}>
              <Text style={styles.highlightIcon}>{item.icon}</Text>
              <Text style={styles.highlightText}>{item.text}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.notice}>{t('sampleNotice')}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.background, flex: 1 },
  scroll: { paddingHorizontal: 20 },
  page: { alignSelf: 'center', maxWidth: 1080, width: '100%' },
  pageWide: { paddingHorizontal: 24 },
  top: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  brandRow: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  logo: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 14,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  logoIcon: { fontSize: 22 },
  brand: {
    color: colors.primary,
    fontFamily,
    fontSize: 22,
    fontWeight: '800',
  },
  city: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.caption,
    fontWeight: '600',
  },
  hero: { gap: 20, marginTop: 36 },
  heroWide: { flexDirection: 'row', alignItems: 'center' },
  heroCopy: { flex: 1 },
  kicker: {
    color: colors.secondary,
    fontFamily,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.mainText,
    fontFamily,
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 42,
    marginTop: 8,
  },
  support: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.body,
    lineHeight: 24,
    marginTop: 12,
    maxWidth: 460,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 22 },
  adminLink: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.caption,
    marginTop: 14,
    textDecorationLine: 'underline',
  },
  artCard: {
    backgroundColor: colors.primaryContainer,
    borderRadius: radii.xl,
    flex: 1,
    minHeight: 180,
    padding: 24,
    ...shadows.card,
  },
  artIcon: { fontSize: 36 },
  artTitle: {
    color: colors.white,
    fontFamily,
    fontSize: typography.sectionTitle,
    fontWeight: '800',
    marginTop: 12,
  },
  artBody: {
    color: '#D7E4EE',
    fontFamily,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    marginTop: 8,
  },
  highlights: { gap: 12, marginTop: 28 },
  highlightsWide: { flexDirection: 'row' },
  highlight: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flex: 1,
    padding: 16,
    ...shadows.card,
  },
  highlightIcon: { fontSize: 22, marginBottom: 8 },
  highlightText: {
    color: colors.mainText,
    fontFamily,
    fontSize: typography.subtitle,
    fontWeight: '700',
  },
  notice: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.caption,
    marginTop: 20,
  },
});
