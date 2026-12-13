import { useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import HeroCarousel, {
  type HeroCarouselSlide,
} from '../components/HeroCarousel';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import type { DemoAuthResult } from '../auth/demoAuth';

type WelcomeScreenProps = {
  onLogin: (identifier: string, password: string) => DemoAuthResult;
  onRegister: () => void;
};

const heroBadge = require('../../assets/icon.png');

export default function WelcomeScreen({
  onLogin,
  onRegister,
}: WelcomeScreenProps) {
  const { mode, colors: themeColors, toggleTheme } = useTheme();
  const styles = useThemedStyles(baseStyles);
  const { width: windowWidth } = useWindowDimensions();
  const isCompact = windowWidth < 380;
  const isDark = mode === 'dark';
  const [language, setLanguage] = useState<'en' | 'am'>('en');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const isAmharic = language === 'am';

  const slides = useMemo<HeroCarouselSlide[]>(
    () => [
      {
        id: 'care',
        emoji: '🏠',
        support: '🔨  🔧  🪛',
        caption: isAmharic
          ? 'ቤትዎ ተገቢው እንክብካቤ ይገባዋል።'
          : 'Your home deserves the right care.',
      },
      {
        id: 'technician',
        emoji: '👷',
        support: '🧰  🛠️',
        caption: isAmharic
          ? 'ከአካባቢዎ ታማኝ ቴክኒሻን ጋር ይገናኙ።'
          : 'Connect with trusted local technicians.',
      },
      {
        id: 'guidance',
        emoji: '📋',
        support: '📐  🪚',
        caption: isAmharic
          ? 'ለዕለት ተዕለት ጥገናዎች ደረጃ በደረጃ መመሪያ።'
          : 'Step-by-step guidance for everyday repairs.',
      },
    ],
    [isAmharic],
  );

  const handleLogin = () => {
    if (!identifier.trim() || !password) {
      setError('Enter your username/email and password.');
      return;
    }

    const result = onLogin(identifier, password);
    if (!result.success) {
      setError(result.message);
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        {
          backgroundColor:
            isDark ? themeColors.background : colors.page,
        },
      ]}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.container,
          isCompact && styles.containerCompact,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logo}>
              <Text style={styles.logoIcon}>🔧</Text>
            </View>
            <View style={styles.brandCopy}>
              <Text style={styles.brand}>Fix-Mate</Text>
              <Text style={styles.brandLocation}>
                {isAmharic ? 'ዲላ፣ ኢትዮጵያ' : 'Dilla, Ethiopia'}
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <View style={styles.languageSelector}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Switch to English"
                accessibilityState={{ selected: language === 'en' }}
                hitSlop={6}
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
                hitSlop={6}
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              hitSlop={6}
              onPress={toggleTheme}
              style={({ pressed }) => [
                styles.themeToggle,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.themeToggleText}>
                {mode === 'dark' ? '☀' : '☾'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={[styles.content, isCompact && styles.contentCompact]}>
          <Text style={styles.tag}>
            {isAmharic ? 'የቤት ጥገና በቀላሉ' : 'HOME REPAIR MADE SIMPLE'}
          </Text>
          <Text style={[styles.title, isCompact && styles.titleCompact]}>
            {isAmharic
              ? 'ቤትዎን በብልሃት\nያስተካክሉ።'
              : 'Fix Your Home,\nthe Smarter Way.'}
          </Text>
          <Text style={styles.description}>
            {isAmharic
              ? 'ተግባራዊ የጥገና መመሪያ ያግኙ ወይም ከአካባቢዎ ታማኝ ቴክኒሻን ጋር ይገናኙ።'
              : 'Get practical repair guidance or connect with a local technician you can trust.'}
          </Text>

          <HeroCarousel
            slides={slides}
            badge={heroBadge}
          />

          <Text style={styles.demoNotice}>
            {isAmharic
              ? 'የማሳያ መለያዎች ብቻ። ይህ መግቢያ እውነተኛ ደህንነት አይሰጥም።'
              : 'Frontend demo only. Sign-in here does not provide real authentication or security.'}
          </Text>

          <View style={styles.authForm}>
            <Text style={styles.inputLabel}>
              {isAmharic ? 'የተጠቃሚ ስም ወይም ኢሜይል' : 'Username or Email'}
            </Text>
            <TextInput
              accessibilityLabel="Username or Email"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={(value) => {
                setIdentifier(value);
                setError('');
              }}
              onSubmitEditing={() => passwordInput.current?.focus()}
              placeholder="Enter username or email"
              placeholderTextColor={colors.placeholder}
              returnKeyType="next"
              style={styles.authInput}
              value={identifier}
            />
            <Text style={[styles.inputLabel, styles.inputLabelSpaced]}>
              {isAmharic ? 'የይለፍ ቃል' : 'Password'}
            </Text>
            <TextInput
              accessibilityLabel="Password"
              ref={passwordInput}
              autoCapitalize="none"
              onChangeText={(value) => {
                setPassword(value);
                setError('');
              }}
              onSubmitEditing={handleLogin}
              placeholder="Enter password"
              placeholderTextColor={colors.placeholder}
              returnKeyType="done"
              secureTextEntry
              style={styles.authInput}
              value={password}
            />
            {error !== '' && (
              <Text accessibilityLiveRegion="polite" style={styles.authError}>
                {error}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isAmharic ? 'ግባ' : 'Login'}
              onPress={handleLogin}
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
              accessibilityLabel={
                isAmharic ? 'ይመዝገቡ / መለያ ይፍጠሩ' : 'Register / Create Account'
              }
              onPress={onRegister}
              style={({ pressed }) => [
                styles.registerButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.registerText}>
                {isAmharic ? 'ይመዝገቡ / መለያ ይፍጠሩ' : 'Register / Create Account'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.footerDivider} />
          <Text style={styles.footer}>
            {isAmharic
              ? 'ቤትዎ። መፍትሄዎ። Fix-Mate.'
              : 'Your Home. Your Solution. Fix-Mate.'}
          </Text>
          <Text style={styles.location}>
            {isAmharic ? 'ዲላ፣ ኢትዮጵያ' : 'Dilla, Ethiopia'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const colors = {
  page: '#173B57',
  navy: '#173B57',
  white: '#FFFFFF',
  lightText: '#E2EDF5',
  brightTeal: '#79D6C8',
  borderStrong: '#CBD5E1',
  placeholder: '#94A3B8',
  errorBg: '#FEF2F2',
  errorText: '#DC2626',
} as const;

const baseStyles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.page,
    flex: 1,
  },
  screen: {
    flex: 1,
    width: '100%',
  },
  container: {
    alignSelf: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    maxWidth: 660,
    paddingHorizontal: 20,
    paddingVertical: 18,
    width: '100%',
  },
  containerCompact: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
    paddingHorizontal: 2,
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
  },
  logo: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 11,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  logoIcon: {
    fontSize: 19,
  },
  brandCopy: {
    marginLeft: 9,
  },
  brand: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  brandLocation: {
    color: colors.lightText,
    fontSize: 11,
    marginTop: 1,
  },
  headerActions: {
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 8,
  },
  languageSelector: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderColor: 'rgba(255,255,255,0.35)',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 3,
  },
  languageButton: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  languageButtonSelected: {
    backgroundColor: colors.white,
  },
  language: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  languageSelected: {
    color: colors.navy,
  },
  languageUnselected: {
    color: colors.white,
  },
  themeToggle: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderColor: 'rgba(255,255,255,0.35)',
    borderRadius: 18,
    borderWidth: 1,
    height: 34,
    justifyContent: 'center',
    marginLeft: 8,
    width: 34,
  },
  themeToggleText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '700',
  },
  content: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    padding: 8,
  },
  contentCompact: {
    padding: 2,
  },
  tag: {
    color: colors.brightTeal,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 14,
    textAlign: 'center',
  },
  title: {
    color: colors.white,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
    lineHeight: 38,
    textAlign: 'center',
  },
  titleCompact: {
    fontSize: 26,
    lineHeight: 33,
  },
  description: {
    color: colors.lightText,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 20,
    marginTop: 10,
    maxWidth: 360,
    textAlign: 'center',
  },
  demoNotice: {
    color: colors.lightText,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 14,
    maxWidth: 360,
    textAlign: 'center',
  },
  authForm: {
    alignSelf: 'center',
    maxWidth: 300,
    width: '100%',
  },
  inputLabel: {
    color: colors.lightText,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  inputLabelSpaced: {
    marginTop: 12,
  },
  authInput: {
    backgroundColor: colors.white,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.navy,
    fontSize: 14,
    minHeight: 44,
    paddingHorizontal: 13,
    paddingVertical: 10,
    textAlign: 'left',
    width: '100%',
  },
  authError: {
    color: colors.errorText,
    backgroundColor: colors.errorBg,
    borderRadius: 8,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
    marginTop: 10,
    padding: 10,
    textAlign: 'center',
  },
  loginButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 10,
    justifyContent: 'center',
    marginTop: 12,
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 11,
    width: '100%',
  },
  loginText: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '700',
  },
  registerButton: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    marginTop: 9,
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: '100%',
  },
  registerText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  footerDivider: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    height: 1,
    marginBottom: 14,
    marginTop: 20,
    maxWidth: 300,
    width: '100%',
  },
  footer: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  location: {
    color: colors.lightText,
    fontSize: 11,
    marginTop: 5,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
