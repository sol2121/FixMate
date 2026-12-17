import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import type { AccountRole } from '../types/account';

type Language = 'en' | 'am';

type LoginScreenProps = {
  accountType: AccountRole;
  onLogin: () => void;
  onRegister: () => void;
  onBack: () => void;
  onExplore: () => void;
  onForgotPassword?: () => void;
  onChangeAccountType?: (accountType: AccountRole) => void;
};

export default function LoginScreen({
  accountType,
  onLogin,
  onRegister,
  onBack,
  onExplore,
  onForgotPassword,
  onChangeAccountType,
}: LoginScreenProps) {
  const [language, setLanguage] = useState<Language>('en');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const { width } = useWindowDimensions();

  const isAmharic = language === 'am';
  const isAdmin = accountType === 'admin';
  const isDesktop = width >= 900;
  const portalLabel = isAdmin
    ? isAmharic
      ? 'የአስተዳዳሪ መግቢያ'
      : 'ADMIN PORTAL'
    : accountType === 'technician'
      ? isAmharic
        ? 'የቴክኒሻን መግቢያ'
        : 'TECHNICIAN PORTAL'
      : isAmharic
        ? 'የደንበኛ መግቢያ'
        : 'CUSTOMER PORTAL';
  const screenTitle = isAdmin
    ? isAmharic
      ? 'የአስተዳዳሪ መግቢያ'
      : 'Admin Demo Login'
    : isAmharic
      ? 'እንኳን ደህና መጡ'
      : 'Welcome Back';
  const introduction = isAdmin
    ? isAmharic
      ? 'የአስተዳዳሪ ማሳያውን ለመክፈት ይግቡ።'
      : 'Sign in to open the local Admin demo dashboard.'
    : isAmharic
      ? 'የቤት ጥገና አገልግሎቶችን ለመጠቀም ይግቡ።'
      : accountType === 'technician'
        ? 'Sign in to continue to the technician experience.'
        : 'Sign in to continue with your home repair services.';
  const identifierLabel = isAdmin
    ? isAmharic
      ? 'ኢሜይል ወይም የተጠቃሚ ስም'
      : 'Email or Username'
    : isAmharic
      ? 'ኢሜይል ወይም ስልክ ቁጥር'
      : 'Email or Phone Number';

  const handleLogin = () => {
    if (!identifier.trim() || !password.trim()) {
      setError(
        isAmharic
          ? isAdmin
            ? 'ኢሜይል/የተጠቃሚ ስም እና የይለፍ ቃል ያስገቡ።'
            : 'ኢሜይል/ስልክ እና የይለፍ ቃል ያስገቡ።'
          : isAdmin
            ? 'Please enter your email/username and password.'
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

  const fillDemoCredentials = () => {
    setIdentifier(
      isAdmin
        ? 'admin@fixmate.demo'
        : accountType === 'technician'
          ? 'sara.tech@fixmate.demo'
          : 'samira@fixmate.demo',
    );
    setPassword('demo1234');
    setError('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: width < 400 ? 16 : isDesktop ? 32 : 24,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator
        >
          <View style={[styles.page, isDesktop && styles.pageDesktop]}>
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
                  accessibilityLabel="Switch to English"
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
                  accessibilityLabel="Switch to Amharic"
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

            <View
              style={[
                styles.loginLayout,
                isDesktop && styles.loginLayoutDesktop,
              ]}
            >
              <View
                style={[
                  styles.introduction,
                  isDesktop && styles.introductionDesktop,
                ]}
              >
                <Text style={styles.eyebrow}>{portalLabel}</Text>
                <Text style={styles.title}>{screenTitle}</Text>
                <Text style={styles.subtitle}>{introduction}</Text>
                {isAdmin && (
                  <View style={styles.demoNotice}>
                    <Text style={styles.demoNoticeText}>
                      {isAmharic
                        ? 'የፊት ገጽ ማሳያ ብቻ ነው። ማንኛውንም መለያ እና ቢያንስ 6 ቁምፊ ያለው የይለፍ ቃል ይጠቀሙ፤ እውነተኛ ማረጋገጫ አይደረግም።'
                        : 'Frontend demo only: any identifier and password with 6+ characters opens the sample dashboard. No authentication is performed.'}
                    </Text>
                  </View>
                )}
              </View>

              <View
                style={[
                  styles.formColumn,
                  isDesktop && styles.formColumnDesktop,
                ]}
              >
                <View style={styles.formCard}>
                  {onChangeAccountType && !isAdmin && (
                    <View style={styles.demoFillRow}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => onChangeAccountType('customer')}
                        style={[
                          styles.demoFillButton,
                          accountType === 'customer' && styles.checkboxSelected,
                        ]}
                      >
                        <Text style={styles.demoFillButtonText}>Customer</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => onChangeAccountType('technician')}
                        style={[
                          styles.demoFillButton,
                          accountType === 'technician' && styles.checkboxSelected,
                        ]}
                      >
                        <Text style={styles.demoFillButtonText}>Technician</Text>
                      </Pressable>
                    </View>
                  )}
                  <View style={styles.demoFillRow}>
                    <Text style={styles.demoFillHint}>
                      {isAmharic ? 'ፈጣን ማሳያ መግቢያ' : 'Quick demo login'}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Fill demo credentials"
                      onPress={fillDemoCredentials}
                      style={({ pressed }) => [
                        styles.demoFillButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.demoFillButtonText}>
                        {isAmharic ? 'ሙላ (Demo)' : 'Fill Demo Credentials'}
                      </Text>
                    </Pressable>
                  </View>

                  <Text style={styles.fieldLabel}>{identifierLabel}</Text>
                  <TextInput
                    accessibilityLabel={identifierLabel}
                    value={identifier}
                    onChangeText={handleIdentifierChange}
                    placeholder={
                      isAdmin
                        ? 'Email or username'
                        : 'Email or 09XXXXXXXX'
                    }
                    keyboardType={isAdmin ? 'default' : 'email-address'}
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
                      accessibilityLabel={
                        isAmharic ? 'የይለፍ ቃል' : 'Password'
                      }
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
                      accessibilityLabel={
                        showPassword ? 'Hide password' : 'Show password'
                      }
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
                          remember
                            ? styles.checkboxSelected
                            : styles.checkboxUnselected,
                        ]}
                      >
                        {remember && (
                          <Text style={styles.checkmark}>✓</Text>
                        )}
                      </View>
                      <Text style={styles.rememberText}>
                        {isAmharic ? 'አስታውሰኝ' : 'Remember me'}
                      </Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      onPress={() =>
                        onForgotPassword
                          ? onForgotPassword()
                          : setError(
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
                    <View
                      accessibilityLiveRegion="polite"
                      style={styles.errorBox}
                    >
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

                {!isAdmin && (
                  <View style={styles.registerCard}>
                    <View style={styles.registerCopy}>
                      <Text style={styles.registerTitle}>
                        {isAmharic
                          ? 'አዲስ ወደ Fix-Mate?'
                          : 'New to Fix-Mate?'}
                      </Text>
                      <Text style={styles.registerDescription}>
                        {isAmharic
                          ? 'አዲስ መለያ ይፍጠሩ።'
                          : 'Create your account today.'}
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

                <Text style={styles.footer}>
                  Fix-Mate • Serving Dilla Community
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
} as const;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    paddingBottom: 40,
    paddingTop: 12,
    width: '100%',
  },
  page: {
    flexGrow: 1,
    maxWidth: 620,
    width: '100%',
  },
  pageDesktop: {
    justifyContent: 'center',
    maxWidth: 1040,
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
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 48,
    paddingHorizontal: 12,
    paddingVertical: 8,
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
  loginLayout: {
    width: '100%',
  },
  loginLayoutDesktop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 36,
    marginTop: 20,
  },
  introductionDesktop: {
    flex: 0.9,
    marginBottom: 0,
    marginTop: 12,
    paddingTop: 8,
  },
  formColumn: {
    width: '100%',
  },
  formColumnDesktop: {
    flex: 1,
    width: 'auto',
  },
  demoNotice: {
    backgroundColor: colors.paleLavender,
    borderRadius: 12,
    marginTop: 18,
    padding: 14,
  },
  demoNoticeText: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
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
  formCard: {
    backgroundColor: colors.white,
    borderColor: colors.slate200,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  demoFillRow: {
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  demoFillHint: {
    color: colors.slate600,
    fontSize: 12,
    fontWeight: '600',
  },
  demoFillButton: {
    backgroundColor: colors.white,
    borderColor: colors.slate200,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  demoFillButtonText: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '700',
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
