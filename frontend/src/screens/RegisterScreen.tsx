import { useThemedStyles } from '../theme/ThemeContext';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { DemoAuthResult, DemoRegistration } from '../auth/demoAuth';
import { useTheme } from '../theme/ThemeContext';

type Language = 'en' | 'am';

type RegisterScreenProps = {
  onLogin: () => void;
  onRegister: (registration: DemoRegistration) => DemoAuthResult;
  onBack: () => void;
};

export default function RegisterScreen({
  onLogin,
  onRegister,
  onBack,
}: RegisterScreenProps) {
  const styles = useThemedStyles(baseStyles);
  const { mode } = useTheme();
  const [language, setLanguage] = useState<Language>('en');
  const [role, setRole] = useState<'customer' | 'technician'>('customer');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isAmharic = language === 'am';

  const labels = {
    back: isAmharic ? 'ተመለስ' : 'Back',
    title: isAmharic ? 'መለያ ይፍጠሩ' : 'Create Your Account',
    subtitle: isAmharic
      ? 'ከአካባቢዎ ባለሙያዎች ጋር ይገናኙ።'
      : 'Join Fix-Mate for repair guidance and local professionals.',
    fullName: isAmharic ? 'ሙሉ ስም' : 'Full Name',
    username: isAmharic ? 'የተጠቃሚ ስም' : 'Username',
    phone: isAmharic ? 'ስልክ ቁጥር' : 'Mobile Phone',
    email: isAmharic ? 'ኢሜይል' : 'Email Address',
    password: isAmharic ? 'የይለፍ ቃል' : 'Password',
    confirm: isAmharic ? 'የይለፍ ቃል ያረጋግጡ' : 'Confirm Password',
    terms: isAmharic
      ? 'የአገልግሎት ውሉን እና የግላዊነት ፖሊሲውን ተቀብያለሁ።'
      : 'I agree to the Terms of Service and Privacy Policy.',
    already: isAmharic
      ? 'አስቀድመው መለያ አለዎት?'
      : 'Already have an account?',
    login: isAmharic ? 'ግባ' : 'Sign In',
  };
  const setSelectedRole = (selectedRole: 'customer' | 'technician') => {
    setRole(selectedRole);
    setErrors({});
  };

  const roleSwipeResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_event, gestureState) =>
        Math.abs(gestureState.dx) >= 70 &&
        Math.abs(gestureState.dx) > Math.abs(gestureState.dy) * 1.3,
      onPanResponderRelease: (_event, gestureState) => {
        setRole(gestureState.dx < 0 ? 'technician' : 'customer');
        setErrors({});
      },
    }),
  ).current;

  const passwordStrength = () => {
    if (!password) return 0;

    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;

    return score;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (fullName.trim().length < 3) {
      newErrors.fullName = isAmharic
        ? 'ሙሉ ስምዎን ያስገቡ።'
        : 'Please enter your full name.';
    }

    if (username.trim().length < 3) {
      newErrors.username = 'Username must contain at least 3 characters.';
    }

    const cleanPhone = phone.replace(/\s/g, '');
    if (!/^9\d{8}$/.test(cleanPhone)) {
      newErrors.phone = isAmharic
        ? 'ትክክለኛ 9 አሃዝ ስልክ ያስገቡ።'
        : 'Enter a valid 9-digit Ethiopian mobile number.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Enter a valid email address.';
    }

    if (password.length < 8) {
      newErrors.password = isAmharic
        ? 'የይለፍ ቃሉ ቢያንስ 8 ፊደላት ይሁን።'
        : 'Password must contain at least 8 characters.';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = isAmharic
        ? 'የይለፍ ቃሎች አይመሳሰሉም።'
        : 'Passwords do not match.';
    }

    if (!acceptedTerms) {
      newErrors.terms = isAmharic
        ? 'የአገልግሎት ውሉን ይቀበሉ።'
        : 'You must accept the terms to continue.';
    }

    if (role === 'technician') {
      if (!specialty.trim()) {
        newErrors.specialty = 'Enter your primary repair skill or specialty.';
      }
      if (!/^\d{1,2}$/.test(experienceYears) || Number(experienceYears) < 0) {
        newErrors.experienceYears = 'Enter your experience in whole years.';
      }
      if (!serviceArea.trim()) {
        newErrors.serviceArea = 'Enter the area where you provide service.';
      }
      if (!qualifications.trim()) {
        newErrors.qualifications =
          'Describe your relevant qualifications or experience.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = () => {
    if (!validateForm()) return;
    const result = onRegister({
      role,
      fullName: fullName.trim(),
      username: username.trim(),
      phone: phone.replace(/\s/g, ''),
      email: email.trim(),
      password,
      ...(role === 'technician'
        ? {
            specialty: specialty.trim(),
            experienceYears: Number(experienceYears),
            serviceArea: serviceArea.trim(),
            qualifications: qualifications.trim(),
          }
        : {}),
    });

    if (!result.success) {
      setErrors({ submit: result.message });
    }
  };

  const errorText = (message?: string) => {
    if (!message) return null;
    return <Text style={styles.errorText}>{message}</Text>;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={styles.backButton}
            >
              <Text style={styles.backText}>← {labels.back}</Text>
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
                <Text style={styles.languageText}>EN</Text>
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
                <Text style={styles.languageText}>አማ</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.brand}>
            <View style={styles.logo}>
              <Text style={styles.logoIcon}>⌂</Text>
            </View>
            <View style={styles.brandCopy}>
              <Text style={styles.brandName}>Fix-Mate</Text>
              <Text style={styles.location}>Dilla, Ethiopia</Text>
            </View>
            <View style={styles.customerBadge}>
              <Text style={styles.customerBadgeText}>
                {role === 'customer' ? 'Customer' : 'Technician'}
              </Text>
            </View>
          </View>

          <View style={styles.introduction}>
            <Text style={styles.title}>{labels.title}</Text>
            <Text style={styles.subtitle}>{labels.subtitle}</Text>
          </View>

          <View
            {...roleSwipeResponder.panHandlers}
          >
            <View
              accessibilityLabel="Choose account type. Swipe horizontally to switch."
              style={styles.roleSelector}
            >
              {(['customer', 'technician'] as const).map((option) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: role === option }}
                  key={option}
                  onPress={() => setSelectedRole(option)}
                  style={[
                    styles.roleOption,
                    role === option && styles.roleOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.roleOptionTitle,
                      role === option && styles.roleOptionTitleSelected,
                    ]}
                  >
                    {option === 'customer' ? 'Customer' : 'Technician'}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.roleHint}>
              Swipe left or right to switch registration forms.
            </Text>

          <View style={styles.formCard}>
            <View style={styles.demoNotice}>
              <Text style={styles.demoNoticeTitle}>
                Temporary demo account
              </Text>
              <Text style={styles.demoNoticeText}>
                This frontend-only account is kept in memory for this app
                session. It is not a permanent or secure account.
              </Text>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{labels.fullName} *</Text>
              <TextInput
                accessibilityLabel={labels.fullName}
                style={styles.input}
                placeholder="e.g. Abebe Bikila"
                placeholderTextColor={colors.slate400}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
              {errorText(errors.fullName)}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{labels.username} *</Text>
              <TextInput
                accessibilityLabel={labels.username}
                style={styles.input}
                placeholder="Choose a username"
                placeholderTextColor={colors.slate400}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {errorText(errors.username)}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{labels.email} *</Text>
              <TextInput
                accessibilityLabel={labels.email}
                style={styles.input}
                placeholder="name@example.com"
                placeholderTextColor={colors.slate400}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />
              {errorText(errors.email)}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{labels.phone} *</Text>
              <View style={styles.phoneRow}>
                <View style={styles.countryCode}>
                  <Text style={styles.countryCodeText}>+251</Text>
                </View>
                <TextInput
                  accessibilityLabel={labels.phone}
                  style={styles.phoneInput}
                  placeholder="912 345 678"
                  placeholderTextColor={colors.slate400}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  maxLength={11}
                />
              </View>
              <Text style={styles.helperText}>
                SMS verification will be connected later.
              </Text>
              {errorText(errors.phone)}
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.passwordLabelRow}>
                <Text style={styles.fieldLabel}>{labels.password} *</Text>
                <Text style={styles.helperText}>Min. 8 characters</Text>
              </View>
              <View style={styles.passwordInputRow}>
                <TextInput
                  accessibilityLabel={labels.password}
                  style={styles.passwordInput}
                  placeholder="Enter secure password"
                  placeholderTextColor={colors.slate400}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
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

              <View style={styles.strengthRow}>
                <View style={styles.strengthBars}>
                  {[1, 2, 3].map((item) => (
                    <View
                      key={item}
                      style={[
                        styles.strengthBar,
                        passwordStrength() >= item
                          ? styles.strengthBarActive
                          : styles.strengthBarInactive,
                      ]}
                    />
                  ))}
                </View>
                <Text style={styles.strengthLabel}>
                  {!password
                    ? 'Strength'
                    : passwordStrength() === 1
                      ? 'Fair'
                      : passwordStrength() === 2
                        ? 'Good'
                        : 'Strong'}
                </Text>
              </View>
              {errorText(errors.password)}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{labels.confirm} *</Text>
              <View style={styles.passwordInputRow}>
                <TextInput
                  accessibilityLabel={labels.confirm}
                  style={styles.passwordInput}
                  placeholder="Re-enter password"
                  placeholderTextColor={colors.slate400}
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  autoCapitalize="none"
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirmPassword
                      ? 'Hide confirmation password'
                      : 'Show confirmation password'
                  }
                  onPress={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  hitSlop={8}
                >
                  <Text style={styles.passwordToggle}>
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </Text>
                </Pressable>
              </View>

              {errorText(errors.confirmPassword)}
              {confirmPassword.length > 0 &&
                password === confirmPassword && (
                  <Text style={styles.passwordMatch}>✓ Passwords match</Text>
                )}
            </View>

            {role === 'technician' && (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    Primary skill or specialty *
                  </Text>
                  <TextInput
                    accessibilityLabel="Primary skill or specialty"
                    style={styles.input}
                    placeholder="e.g. Plumbing"
                    placeholderTextColor={colors.slate400}
                    value={specialty}
                    onChangeText={setSpecialty}
                  />
                  {errorText(errors.specialty)}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Years of experience *</Text>
                  <TextInput
                    accessibilityLabel="Years of experience"
                    style={styles.input}
                    placeholder="e.g. 3"
                    placeholderTextColor={colors.slate400}
                    keyboardType="number-pad"
                    value={experienceYears}
                    onChangeText={setExperienceYears}
                  />
                  {errorText(errors.experienceYears)}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Service area *</Text>
                  <TextInput
                    accessibilityLabel="Service area"
                    style={styles.input}
                    placeholder="e.g. Dilla Central"
                    placeholderTextColor={colors.slate400}
                    value={serviceArea}
                    onChangeText={setServiceArea}
                  />
                  {errorText(errors.serviceArea)}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    Qualifications and experience *
                  </Text>
                  <TextInput
                    accessibilityLabel="Qualifications and experience"
                    style={[styles.input, styles.multilineInput]}
                    placeholder="Describe relevant training and experience"
                    placeholderTextColor={colors.slate400}
                    multiline
                    value={qualifications}
                    onChangeText={setQualifications}
                  />
                  {errorText(errors.qualifications)}
                </View>
              </>
            )}

            <View style={styles.termsGroup}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: acceptedTerms }}
                onPress={() => setAcceptedTerms(!acceptedTerms)}
                style={styles.termsOption}
              >
                <View
                  style={[
                    styles.checkbox,
                    acceptedTerms
                      ? styles.checkboxSelected
                      : styles.checkboxUnselected,
                  ]}
                >
                  {acceptedTerms && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.termsText}>{labels.terms}</Text>
              </Pressable>
              {errorText(errors.terms)}
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={handleRegister}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryButtonText}>
                Create {role === 'customer' ? 'Customer' : 'Technician'} Account
                {' →'}
              </Text>
            </Pressable>
            {errorText(errors.submit)}
            </View>
          </View>

          <View style={styles.loginPrompt}>
            <Text style={styles.loginPromptText}>{labels.already} </Text>
            <Pressable accessibilityRole="button" onPress={onLogin}>
              <Text style={styles.loginPromptLink}>{labels.login}</Text>
            </Pressable>
          </View>

          <Text style={styles.footer}>Fix-Mate • Dilla, Ethiopia</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const colors = {
  background: '#FAF8FF',
  navy: '#173B57',
  teal: '#006B58',
  white: '#FFFFFF',
  lavender: '#EAEFFF',
  paleGreen: '#D8F5EB',
  slate200: '#E2E8F0',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  slate800: '#1E293B',
  slate900: '#0F172A',
  red600: '#DC2626',
} as const;

const baseStyles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    alignSelf: 'center',
    flexGrow: 1,
    maxWidth: 560,
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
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
    backgroundColor: colors.lavender,
    borderRadius: 999,
    flexDirection: 'row',
    padding: 4,
  },
  languageOption: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  languageOptionSelected: {
    backgroundColor: colors.white,
  },
  languageText: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '700',
  },
  brand: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 20,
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
    color: colors.white,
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
  customerBadge: {
    backgroundColor: colors.paleGreen,
    borderRadius: 999,
    marginLeft: 'auto',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  customerBadgeText: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '600',
  },
  introduction: {
    marginBottom: 20,
  },
  title: {
    color: colors.navy,
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.slate600,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  roleSelector: {
    backgroundColor: colors.lavender,
    borderRadius: 12,
    flexDirection: 'row',
    padding: 4,
  },
  roleOption: {
    alignItems: 'center',
    borderRadius: 9,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
  roleOptionSelected: {
    backgroundColor: colors.white,
    borderColor: colors.slate200,
    borderWidth: 1,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 1,
  },
  roleOptionTitle: {
    color: colors.slate600,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  roleOptionTitleSelected: {
    color: colors.navy,
  },
  roleHint: {
    color: colors.slate500,
    fontSize: 11,
    marginBottom: 12,
    marginTop: 6,
    textAlign: 'center',
  },
  demoNotice: {
    backgroundColor: '#EEF4FA',
    borderRadius: 10,
    marginBottom: 16,
    padding: 12,
  },
  demoNoticeTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  demoNoticeText: {
    color: colors.slate600,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  formCard: {
    backgroundColor: colors.white,
    borderColor: '#F1F5F9',
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  fieldLabel: {
    color: colors.slate800,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.white,
    borderColor: colors.slate200,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.slate900,
    fontSize: 14,
    height: 44,
    paddingHorizontal: 12,
  },
  multilineInput: {
    height: 92,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  phoneRow: {
    flexDirection: 'row',
  },
  countryCode: {
    backgroundColor: colors.lavender,
    borderBottomLeftRadius: 12,
    borderColor: colors.slate200,
    borderTopLeftRadius: 12,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  countryCodeText: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '700',
  },
  phoneInput: {
    backgroundColor: colors.white,
    borderBottomRightRadius: 12,
    borderColor: colors.slate200,
    borderTopRightRadius: 12,
    borderWidth: 1,
    color: colors.slate900,
    flex: 1,
    fontSize: 14,
    height: 44,
    paddingHorizontal: 12,
  },
  helperText: {
    color: colors.slate400,
    fontSize: 12,
    marginTop: 4,
  },
  passwordLabelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  passwordInputRow: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.slate200,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 12,
  },
  passwordInput: {
    color: colors.slate900,
    flex: 1,
    fontSize: 14,
    height: 44,
  },
  passwordToggle: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 8,
  },
  strengthRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 8,
  },
  strengthBars: {
    flex: 1,
    flexDirection: 'row',
    marginRight: 8,
  },
  strengthBar: {
    borderRadius: 999,
    flex: 1,
    height: 6,
    marginRight: 4,
  },
  strengthBarActive: {
    backgroundColor: colors.teal,
  },
  strengthBarInactive: {
    backgroundColor: colors.slate200,
  },
  strengthLabel: {
    color: colors.slate500,
    fontSize: 12,
  },
  errorText: {
    color: colors.red600,
    fontSize: 12,
    marginTop: 4,
  },
  passwordMatch: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  termsGroup: {
    marginBottom: 16,
  },
  termsOption: {
    alignItems: 'flex-start',
    flexDirection: 'row',
  },
  checkbox: {
    alignItems: 'center',
    borderRadius: 3,
    borderWidth: 1,
    height: 20,
    justifyContent: 'center',
    marginRight: 8,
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
  termsText: {
    color: colors.slate600,
    flex: 1,
    fontSize: 12,
    lineHeight: 20,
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
  loginPrompt: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginPromptText: {
    color: colors.slate600,
    fontSize: 14,
  },
  loginPromptLink: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    color: colors.slate400,
    fontSize: 12,
    marginTop: 16,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
});
