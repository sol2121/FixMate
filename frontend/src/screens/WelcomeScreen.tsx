import { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { roleConfig, type WorkspaceRole } from '../theme/tokens';

type WelcomeScreenProps = {
  onLogin: () => void;
  onRegister: () => void;
  onExploreRole?: (role: WorkspaceRole) => void;
};

export default function WelcomeScreen({
  onLogin,
  onRegister,
  onExploreRole,
}: WelcomeScreenProps) {
  const [language, setLanguage] = useState<'en' | 'am'>('en');
  const { width } = useWindowDimensions();
  const isAmharic = language === 'am';
  const isDesktop = width >= 1100;
  const isTablet = width >= 760 && !isDesktop;
  const isTwoColumn = width >= 760;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.container,
          {
            paddingHorizontal: isDesktop ? 64 : isTablet ? 40 : 24,
            paddingVertical: isDesktop ? 32 : 24,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.page}>
          <View style={styles.header}>
            <View style={styles.brandGroup}>
              <View style={styles.logo}>
                <Text style={styles.logoIcon}>🔧</Text>
              </View>
              <View>
                <Text style={styles.brand}>Fix-Mate</Text>
                <Text style={styles.location}>
                  {isAmharic ? 'ዲላ፣ ኢትዮጵያ' : 'Dilla, Ethiopia'}
                </Text>
              </View>
            </View>

            <View style={styles.languageSelector}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Switch to English"
                accessibilityState={{ selected: language === 'en' }}
                hitSlop={8}
                onPress={() => setLanguage('en')}
                style={[
                  styles.languageButton,
                  language === 'en' && styles.languageButtonSelected,
                ]}
              >
                <Text
                  style={[
                    styles.language,
                    language === 'en'
                      ? styles.languageSelected
                      : styles.languageUnselected,
                  ]}
                >
                  EN
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Switch to Amharic"
                accessibilityState={{ selected: language === 'am' }}
                hitSlop={8}
                onPress={() => setLanguage('am')}
                style={[
                  styles.languageButton,
                  language === 'am' && styles.languageButtonSelected,
                ]}
              >
                <Text
                  style={[
                    styles.language,
                    language === 'am'
                      ? styles.languageSelected
                      : styles.languageUnselected,
                  ]}
                >
                  አማ
                </Text>
              </Pressable>
            </View>
          </View>

          <View
            style={[
              styles.hero,
              isTwoColumn ? styles.heroColumns : styles.heroStack,
            ]}
          >
            <View
              style={[
                styles.copyColumn,
                isTwoColumn && styles.copyColumnWide,
                isDesktop && styles.copyColumnDesktop,
              ]}
            >
              <View style={styles.tagPill}>
                <Text style={styles.tag}>
                  {isAmharic ? 'የቤት ጥገና በቀላሉ' : 'HOME REPAIR MADE SIMPLE'}
                </Text>
              </View>
              <Text
                style={[
                  styles.title,
                  isDesktop
                    ? styles.titleDesktop
                    : isTablet
                      ? styles.titleTablet
                      : styles.titleMobile,
                ]}
              >
                {isAmharic
                  ? 'ቤትዎን በብልሃት\nያስተካክሉ።'
                  : 'Fix Your Home,\nthe Smarter Way.'}
              </Text>
              <Text style={styles.description}>
                {isAmharic
                  ? 'ተግባራዊ የጥገና መመሪያ ያግኙ ወይም ከአካባቢዎ ታማኝ ቴክኒሻን ጋር ይገናኙ።'
                  : 'Get practical repair guidance or connect with a local technician you can trust.'}
              </Text>

              <View
                style={[
                  styles.actions,
                  isDesktop && styles.actionsDesktop,
                ]}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={onLogin}
                  style={({ pressed }) => [
                    styles.loginButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.loginText}>
                    {isAmharic ? 'ግባ' : 'Login'}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={onRegister}
                  style={({ pressed }) => [
                    styles.registerButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.registerText}>
                    {isAmharic ? 'ይመዝገቡ' : 'Register'}
                  </Text>
                </Pressable>
              </View>

              {onExploreRole && (
                <View style={styles.quickExploreBox}>
                  <Text style={styles.quickExploreLabel}>
                    {isAmharic
                      ? 'በፍጥነት በሚና ይሞክሩ (Demo):'
                      : 'Quick Demo Preview by Role'}
                  </Text>
                  <View style={styles.quickExploreRow}>
                    {(['customer', 'technician', 'admin'] as WorkspaceRole[]).map(
                      (role) => {
                        const cfg = roleConfig[role];
                        return (
                          <Pressable
                            key={role}
                            accessibilityRole="button"
                            accessibilityLabel={`Preview ${cfg.label} workspace`}
                            onPress={() => onExploreRole(role)}
                            style={({ pressed }) => [
                              styles.quickRoleChip,
                              {
                                backgroundColor: cfg.softBg,
                                borderColor: cfg.border,
                              },
                              pressed && styles.pressed,
                            ]}
                          >
                            <Text style={styles.quickRoleIcon}>{cfg.icon}</Text>
                            <Text
                              style={[
                                styles.quickRoleText,
                                { color: cfg.accent },
                              ]}
                            >
                              {cfg.label}
                            </Text>
                          </Pressable>
                        );
                      },
                    )}
                  </View>
                </View>
              )}

              <Text style={styles.footer}>
                {isAmharic
                  ? 'ቤትዎ። መፍትሄዎ። Fix-Mate.'
                  : 'Your Home. Your Solution. Fix-Mate.'}
              </Text>
            </View>

            <View
              style={[
                styles.illustrationColumn,
                isTwoColumn && styles.illustrationColumnWide,
                !isTwoColumn && styles.illustrationColumnStacked,
              ]}
            >
              <View
                style={[
                  styles.illustration,
                  isDesktop
                    ? styles.illustrationDesktop
                    : isTablet
                      ? styles.illustrationTablet
                      : styles.illustrationMobile,
                ]}
              >
                <View style={styles.artHaloOuter} />
                <View style={styles.artHaloInner} />
                <View style={styles.lightBadge}>
                  <Text style={styles.floatingIcon}>💡</Text>
                </View>
                <View style={styles.toolboxBadge}>
                  <Text style={styles.floatingIcon}>🧰</Text>
                </View>
                <View style={styles.homeCard}>
                  <Text
                    style={[
                      styles.house,
                      isDesktop
                        ? styles.houseDesktop
                        : isTablet
                          ? styles.houseTablet
                          : styles.houseMobile,
                    ]}
                  >
                    🏠
                  </Text>
                  <View style={styles.tools}>
                    <Text style={styles.toolIcon}>🔨</Text>
                    <Text style={styles.toolIcon}>🔧</Text>
                    <Text style={styles.toolIcon}>🪛</Text>
                  </View>
                </View>
                <View style={styles.illustrationCaption}>
                  <View style={styles.captionIcon}>
                    <Text style={styles.captionCheck}>✓</Text>
                  </View>
                  <Text style={styles.illustrationText}>
                    {isAmharic
                      ? 'ቤትዎ ተገቢው እንክብካቤ ይገባዋል።'
                      : 'Your home deserves the right care.'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const colors = {
  background: '#FAF8FF',
  primary: '#00253E',
  primaryContainer: '#173B57',
  secondary: '#006B58',
  white: '#FFFFFF',
  paleGreen: '#E8F4F0',
  softGreen: '#D8F5EB',
  lavender: '#EAEFFF',
  slate200: '#E2E8F0',
  slate500: '#64748B',
  slate600: '#475569',
} as const;

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    flex: 1,
    width: '100%',
  },
  container: {
    alignItems: 'center',
    flexGrow: 1,
    width: '100%',
  },
  page: {
    alignSelf: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    maxWidth: 1400,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
    minHeight: 54,
    width: '100%',
  },
  brandGroup: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  logo: {
    alignItems: 'center',
    backgroundColor: colors.primaryContainer,
    borderRadius: 14,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  logoIcon: {
    fontSize: 23,
  },
  brand: {
    color: colors.primary,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginLeft: 12,
  },
  location: {
    color: colors.slate500,
    fontSize: 12,
    marginLeft: 12,
    marginTop: 2,
  },
  languageSelector: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.slate200,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 4,
  },
  languageButton: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 48,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  languageButtonSelected: {
    backgroundColor: colors.primaryContainer,
  },
  language: {
    fontSize: 13,
  },
  languageSelected: {
    color: colors.white,
    fontWeight: '700',
  },
  languageUnselected: {
    color: colors.slate600,
    fontWeight: '600',
  },
  hero: {
    alignItems: 'center',
    width: '100%',
  },
  heroColumns: {
    flexDirection: 'row',
    gap: 40,
  },
  heroStack: {
    flexDirection: 'column',
  },
  copyColumn: {
    alignItems: 'flex-start',
    width: '100%',
  },
  copyColumnWide: {
    flex: 1,
    paddingRight: 8,
  },
  copyColumnDesktop: {
    paddingRight: 24,
  },
  tagPill: {
    backgroundColor: colors.paleGreen,
    borderRadius: 999,
    marginBottom: 22,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  tag: {
    color: colors.secondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  title: {
    color: colors.primary,
    fontWeight: '800',
    letterSpacing: -1,
  },
  titleDesktop: {
    fontSize: 56,
    lineHeight: 66,
  },
  titleTablet: {
    fontSize: 40,
    lineHeight: 48,
  },
  titleMobile: {
    fontSize: 40,
    lineHeight: 48,
  },
  description: {
    color: colors.slate600,
    fontSize: 16,
    lineHeight: 26,
    marginTop: 18,
    maxWidth: 520,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 28,
    width: '100%',
  },
  actionsDesktop: {
    maxWidth: 390,
  },
  loginButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 14,
    flex: 1,
    justifyContent: 'center',
    minHeight: 54,
    paddingHorizontal: 20,
  },
  loginText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  registerButton: {
    alignItems: 'center',
    backgroundColor: colors.secondary,
    borderRadius: 14,
    flex: 1,
    justifyContent: 'center',
    minHeight: 54,
    paddingHorizontal: 20,
  },
  registerText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  quickExploreBox: {
    marginTop: 20,
    width: '100%',
    maxWidth: 460,
  },
  quickExploreLabel: {
    color: colors.slate500,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quickExploreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickRoleChip: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    minHeight: 42,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  quickRoleIcon: {
    fontSize: 15,
  },
  quickRoleText: {
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    color: colors.primaryContainer,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 26,
  },
  illustrationColumn: {
    width: '100%',
  },
  illustrationColumnWide: {
    flex: 1,
  },
  illustrationColumnStacked: {
    marginTop: 34,
  },
  illustration: {
    alignItems: 'center',
    backgroundColor: colors.paleGreen,
    borderColor: '#D8E9E4',
    borderRadius: 30,
    borderWidth: 1,
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 24,
    position: 'relative',
    width: '100%',
  },
  illustrationDesktop: {
    minHeight: 490,
  },
  illustrationTablet: {
    minHeight: 390,
    padding: 18,
  },
  illustrationMobile: {
    minHeight: 320,
  },
  artHaloOuter: {
    backgroundColor: colors.softGreen,
    borderRadius: 220,
    height: 300,
    position: 'absolute',
    width: 300,
  },
  artHaloInner: {
    backgroundColor: '#EFF8F5',
    borderRadius: 160,
    height: 210,
    position: 'absolute',
    width: 210,
  },
  homeCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#F3F7F6',
    borderRadius: 28,
    borderWidth: 1,
    elevation: 5,
    justifyContent: 'center',
    maxWidth: 330,
    paddingHorizontal: 30,
    paddingVertical: 22,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    width: '76%',
  },
  house: {
    textAlign: 'center',
  },
  houseDesktop: {
    fontSize: 112,
    lineHeight: 132,
  },
  houseTablet: {
    fontSize: 88,
    lineHeight: 104,
  },
  houseMobile: {
    fontSize: 84,
    lineHeight: 100,
  },
  tools: {
    alignItems: 'center',
    backgroundColor: colors.lavender,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 14,
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  toolIcon: {
    fontSize: 22,
  },
  lightBadge: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 24,
    elevation: 3,
    height: 54,
    justifyContent: 'center',
    left: '12%',
    position: 'absolute',
    top: '18%',
    width: 54,
  },
  toolboxBadge: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 24,
    bottom: '25%',
    elevation: 3,
    height: 56,
    justifyContent: 'center',
    position: 'absolute',
    right: '10%',
    width: 56,
  },
  floatingIcon: {
    fontSize: 25,
  },
  illustrationCaption: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EFED',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  captionIcon: {
    alignItems: 'center',
    backgroundColor: colors.softGreen,
    borderRadius: 999,
    height: 22,
    justifyContent: 'center',
    marginRight: 8,
    width: 22,
  },
  captionCheck: {
    color: colors.secondary,
    fontSize: 13,
    fontWeight: '800',
  },
  illustrationText: {
    color: colors.primaryContainer,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.82,
  },
});
