import { useThemedStyles } from '../theme/ThemeContext';
import { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { AccountRole } from '../types/accountRole';

type Language = 'en' | 'am';

type LoginScreenProps = {
  role: AccountRole;
  onLogin: () => void;
  onRegister?: () => void;
  onBack: () => void;
  onExplore: () => void;
};

export default function LoginScreen({
  role,
  onLogin,
  onRegister,
  onBack,
  onExplore,
}: LoginScreenProps) {
  const styles = useThemedStyles(baseStyles);
  const [language, setLanguage] = useState<Language>('en');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');

  const isAmharic = language === 'am';
  const roleTitle = role[0].toUpperCase() + role.slice(1);

  const handleLogin = () => {
    if (!identifier.trim() || !password.trim()) {
      setError(
        isAmharic
          ? 'ኢሜይል/ስልክ እና የይለፍ ቃል ያስገቡ።'
          : 'Please enter your email/phone and password.',
      );
      return;
    }

    if (password.length < 6) {
      setError(
        isAmharic
          ? 'የይለፍ ቃል ቢያንስ 6 ፊደላት መሆን አለበት።'
          : 'Password must contain at least 6 characters.',
      );
      return;
    }

    setError('');
    onLogin();
  };

  const handleIdentifierChange = (value: string) => {
    setIdentifier(value);
    setError('');
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setError('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            onPress={onBack}
            style={styles.backButton}
          >
            <Text style={styles.backText}>
              ← {isAmharic ? 'ተመለስ' : 'Back'}
            </Text>
          </Pressable>

          <View style={styles.languageToggle}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: language === 'en' }}
              onPress={() => setLanguage('en')}
              style={[
                styles.languageOption,
                language === 'en' && styles.languageOptionSelected,
              ]}
            >
              <Text
                style={[
                  styles.languageText,
                  language === 'en' && styles.languageTextSelected,
                ]}
              >
                EN
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: language === 'am' }}
              onPress={() => setLanguage('am')}
              style={[
                styles.languageOption,
                language === 'am' && styles.languageOptionSelected,
              ]}
            >
              <Text
                style={[
                  styles.languageText,
                  language === 'am' && styles.languageTextSelected,
                ]}
              >
                አማ
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.brand}>
          <View style={styles.logo}>
            <Text style={styles.logoIcon}>🛠️</Text>
          </View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandName}>Fix-Mate</Text>
            <Text style={styles.location}>Dilla, Ethiopia</Text>
          </View>
        </View>

        <View style={styles.introduction}>
          <Text style={styles.eyebrow}>
            {isAmharic ? 'የመለያ መግቢያ' : `${roleTitle.toUpperCase()} LOGIN`}
          </Text>
          <Text style={styles.title}>
            {isAmharic ? 'እንኳን ደህና መጡ' : `${roleTitle} Login`}
          </Text>
          <Text style={styles.subtitle}>
            {isAmharic
              ? 'ይህ የፊት ገጽ ማሳያ ብቻ ነው።'
              : `This frontend demo previews the ${roleTitle.toLowerCase()} dashboard; it does not authenticate your identity or permissions.`}
          </Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.fieldLabel}>
            {isAmharic ? 'ኢሜይል ወይም ስልክ ቁጥር' : 'Email or Phone Number'}
          </Text>
          <TextInput
            accessibilityLabel={
              isAmharic ? 'ኢሜይል ወይም ስልክ ቁጥር' : 'Email or Phone Number'
            }
            value={identifier}
            onChangeText={handleIdentifierChange}
            placeholder="Email or 09XXXXXXXX"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.identifierInput}
            placeholderTextColor={colors.placeholder}
          />

          <View style={styles.passwordLabelRow}>
            <Text style={styles.fieldLabel}>
              {isAmharic ? 'የይለፍ ቃል' : 'Password'}
            </Text>
            <Text style={styles.hint}>Min. 6 characters</Text>
          </View>

          <View style={styles.passwordInputRow}>
            <TextInput
              accessibilityLabel={isAmharic ? 'የይለፍ ቃል' : 'Password'}
              value={password}
              onChangeText={handlePasswordChange}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              style={styles.passwordInput}
              placeholderTextColor={colors.placeholder}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              onPress={() => setShowPassword(!showPassword)}
              hitSlop={8}
            >
              <Text style={styles.passwordToggle}>
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.optionsRow}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: remember }}
              onPress={() => setRemember(!remember)}
              style={styles.rememberOption}
            >
              <View
                style={[
                  styles.checkbox,
                  remember ? styles.checkboxSelected : styles.checkboxUnselected,
                ]}
              >
                {remember && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.rememberText}>
                {isAmharic ? 'አስታውሰኝ' : 'Remember me'}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() =>
                setError(
                  isAmharic
                    ? 'የይለፍ ቃል መመለሻ በዚህ የፊት ገጽ ማሳያ አልተዘጋጀም።'
                    : 'Password reset is not available in this frontend demo yet.',
                )
              }
            >
              <Text style={styles.forgotPassword}>
                {isAmharic ? 'የይለፍ ቃል ረሱ?' : 'Forgot Password?'}
              </Text>
            </Pressable>
          </View>

          {error !== '' && (
            <View accessibilityLiveRegion="polite" style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Pressable
            accessibilityRole="button"
            onPress={handleLogin}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>
              {isAmharic ? 'ግባ →' : 'Login →'}
            </Text>
          </Pressable>
        </View>

        {role !== 'customer' && (
          <View style={styles.roleNotice}>
            <Text style={styles.roleNoticeTitle}>
              {role === 'technician'
                ? 'Technician verification is not performed here'
                : 'Admin authorization is not performed here'}
            </Text>
            <Text style={styles.roleNoticeText}>
              {role === 'technician'
                ? 'Technician verification must be controlled by the backend in the real system.'
                : 'Admin access and permissions must be verified by the backend in the real system.'}
            </Text>
          </View>
        )}

        {role === 'customer' && onRegister && (
          <View style={styles.registerCard}>
            <View style={styles.registerCopy}>
              <Text style={styles.registerTitle}>
                {isAmharic ? 'አዲስ ወደ Fix-Mate?' : 'New to Fix-Mate?'}
              </Text>
              <Text style={styles.registerDescription}>
                {isAmharic
                  ? 'አዲስ መለያ ይፍጠሩ።'
                  : 'Create a customer account.'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={onRegister}
              style={({ pressed }) => [
                styles.registerButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.registerButtonText}>
                {isAmharic ? 'መለያ ፍጠር' : 'Register'}
              </Text>
            </Pressable>
          </View>
        )}

        {role === 'customer' && (
          <Pressable
            accessibilityRole="button"
            onPress={onExplore}
            style={styles.guestLink}
          >
            <Text style={styles.guestLinkText}>
              {isAmharic
                ? 'የጥገና መመሪያዎችን እንደ እንግዳ ይመልከቱ'
                : 'Explore repair guides as guest →'}
            </Text>
          </Pressable>
        )}

        <Text style={styles.footer}>
          Fix-Mate • Serving Dilla Community
        </Text>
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
  input: '#F1F5F9',
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  slate800: '#1E293B',
  slate900: '#0F172A',
  placeholder: '#94A3B8',
  red50: '#FEF2F2',
  red600: '#DC2626',
  blue50: '#EFF6FF',
} as const;

const baseStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    alignSelf: 'center',
    flexGrow: 1,
    maxWidth: 560,
    paddingBottom: 40,
    paddingHorizontal: 20,
    paddingTop: 12,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backButton: {
    paddingVertical: 8,
  },
  backText: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '600',
  },
  languageToggle: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.slate200,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 4,
  },
  languageOption: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  languageOptionSelected: {
    backgroundColor: colors.navy,
  },
  languageText: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '700',
  },
  languageTextSelected: {
    color: colors.white,
  },
  brand: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 20,
  },
  logo: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 12,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  logoIcon: {
    fontSize: 24,
  },
  brandCopy: {
    marginLeft: 12,
  },
  brandName: {
    color: colors.navy,
    fontSize: 20,
    fontWeight: '800',
  },
  location: {
    color: colors.slate500,
    fontSize: 12,
  },
  introduction: {
    marginBottom: 20,
    marginTop: 24,
  },
  eyebrow: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    color: colors.navy,
    fontSize: 24,
    fontWeight: '800',
    marginTop: 8,
  },
  subtitle: {
    color: colors.slate600,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  roleNotice: {
    backgroundColor: colors.blue50,
    borderRadius: 12,
    marginBottom: 16,
    padding: 14,
  },
  roleNoticeTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '700',
  },
  roleNoticeText: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  formCard: {
    backgroundColor: colors.white,
    borderColor: colors.slate100,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  fieldLabel: {
    color: colors.slate800,
    fontSize: 14,
    fontWeight: '600',
  },
  identifierInput: {
    backgroundColor: colors.input,
    borderRadius: 12,
    color: colors.slate900,
    fontSize: 14,
    marginBottom: 16,
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  passwordLabelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  hint: {
    color: colors.slate400,
    fontSize: 12,
  },
  passwordInputRow: {
    alignItems: 'center',
    backgroundColor: colors.input,
    borderRadius: 12,
    flexDirection: 'row',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  passwordInput: {
    color: colors.slate900,
    flex: 1,
    fontSize: 14,
    paddingVertical: 14,
  },
  passwordToggle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 10,
  },
  optionsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  rememberOption: {
    alignItems: 'center',
    flexDirection: 'row',
    marginVertical: 2,
  },
  checkbox: {
    alignItems: 'center',
    borderRadius: 3,
    borderWidth: 1,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  checkboxSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  checkboxUnselected: {
    backgroundColor: colors.white,
    borderColor: colors.slate400,
  },
  checkmark: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  rememberText: {
    color: colors.slate600,
    fontSize: 12,
    marginLeft: 8,
  },
  forgotPassword: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '600',
    marginVertical: 2,
  },
  errorBox: {
    backgroundColor: colors.red50,
    borderRadius: 8,
    marginBottom: 12,
    padding: 12,
  },
  errorText: {
    color: colors.red600,
    fontSize: 12,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 12,
    paddingVertical: 14,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  registerCard: {
    alignItems: 'center',
    backgroundColor: colors.paleLavender,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    padding: 16,
  },
  registerCopy: {
    flex: 1,
    paddingRight: 8,
  },
  registerTitle: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  registerDescription: {
    color: colors.slate600,
    fontSize: 12,
    marginTop: 4,
  },
  registerButton: {
    backgroundColor: colors.teal,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  registerButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  guestLink: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  guestLinkText: {
    color: colors.teal,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    color: colors.slate400,
    fontSize: 12,
    paddingBottom: 8,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
});
