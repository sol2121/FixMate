import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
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
import * as ImagePicker from 'expo-image-picker';
import type {
  AccountType,
  DemoAccountRegistration,
} from '../types/account';

type Language = 'en' | 'am';

type RegisterScreenProps = {
  accountType: AccountType;
  onLogin: () => void;
  onRegister: (registration: DemoAccountRegistration) => void;
  onBack: () => void;
};

export default function RegisterScreen({
  accountType,
  onLogin,
  onRegister,
  onBack,
}: RegisterScreenProps) {
  const [language, setLanguage] = useState<Language>('en');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [specialtyInput, setSpecialtyInput] = useState('');
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [serviceLocation, setServiceLocation] = useState('');
  const [profilePictureUri, setProfilePictureUri] = useState<string | null>(
    null,
  );
  const [profilePictureMessage, setProfilePictureMessage] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isAmharic = language === 'am';
  const isTechnician = accountType === 'technician';

  const labels = {
    back: isAmharic ? 'á‰°áˆ˜áˆˆáˆµ' : 'Back',
    title: isAmharic ? 'áˆ˜áˆˆá‹« á‹­ááŒ áˆ©' : 'Create Your Account',
    subtitle: isTechnician
      ? isAmharic
        ? 'á‹¨áŒ¥áŒˆáŠ“ á‰£áˆˆáˆ™á‹« áˆ˜áŒˆáˆˆáŒ« áˆˆáˆ›á‹˜áŒ‹áŒ€á‰µ á‹¨áˆ˜áˆˆá‹« áˆ˜áˆ¨áŒƒá‹ŽáŠ• á‹«áˆµáŒˆá‰¡á¢'
        : 'Enter your account details and technician profile information.'
      : isAmharic
        ? 'á‹¨áŒ¥áŒˆáŠ“ áˆ˜áˆ˜áˆªá‹«á‹Žá‰½áŠ• á‹­áŒ á‰€áˆ™ áŠ¥áŠ“ á‹¨áŠ áŠ«á‰£á‰¢á‹ŽáŠ• á‰£áˆˆáˆ™á‹«á‹Žá‰½ á‹«áŒáŠ™á¢'
        : 'Create an account to explore repair guidance and local technicians.',
    accountType: isTechnician
      ? isAmharic
        ? 'á‰´áŠ­áŠ’áˆ»áŠ•'
        : 'Technician'
      : isAmharic
        ? 'á‹°áŠ•á‰ áŠ›'
        : 'Customer',
    fullName: isAmharic ? 'áˆ™áˆ‰ áˆµáˆ' : 'Full Name',
    phone: isAmharic ? 'áˆµáˆáŠ­ á‰áŒ¥áˆ­' : 'Mobile Phone',
    email: isAmharic ? 'áŠ¢áˆœá‹­áˆ (áŠ áˆ›áˆ«áŒ­)' : 'Email Address (Optional)',
    password: isAmharic ? 'á‹¨á‹­áˆˆá á‰ƒáˆ' : 'Password',
    confirm: isAmharic ? 'á‹¨á‹­áˆˆá á‰ƒáˆ á‹«áˆ¨áŒ‹áŒáŒ¡' : 'Confirm Password',
    create: isAmharic ? 'áˆ˜áˆˆá‹« ááŒ áˆ­' : 'Create Account',
    terms: isAmharic
      ? 'á‹¨áŠ áŒˆáˆáŒáˆŽá‰µ á‹áˆ‰áŠ• áŠ¥áŠ“ á‹¨áŒáˆ‹á‹ŠáŠá‰µ á–áˆŠáˆ²á‹áŠ• á‰°á‰€á‰¥á‹«áˆˆáˆá¢'
      : 'I agree to the Terms of Service and Privacy Policy.',
    already: isAmharic
      ? 'áŠ áˆµá‰€á‹µáˆ˜á‹ áˆ˜áˆˆá‹« áŠ áˆˆá‹Žá‰µ?'
      : 'Already have an account?',
    login: isAmharic ? 'áŒá‰£' : 'Sign In',
    technicianProfile: isAmharic
      ? 'á‹¨á‰´áŠ­áŠ’áˆ»áŠ• áˆ˜áŒˆáˆˆáŒ«'
      : 'Technician profile',
    profilePicture: isAmharic ? 'á‹¨áˆ˜áŒˆáˆˆáŒ« áŽá‰¶' : 'Profile Picture',
    choosePhoto: isAmharic ? 'áŽá‰¶ á‹­áˆáˆ¨áŒ¡' : 'Choose photo',
    changePhoto: isAmharic ? 'á‰€á‹­áˆ­' : 'Change',
    removePhoto: isAmharic ? 'áŠ áˆµá‹ˆáŒá‹µ' : 'Remove',
    photoDemoNote: isAmharic
      ? 'áŽá‰¶á‹ áˆˆá‹šáˆ… áˆ›áˆ³á‹« á‰¥á‰» áŠá‹á¤ á‹ˆá‹° áˆ°áˆ­á‰¨áˆ­ áŠ á‹­áˆ‹áŠ­áˆ á‹ˆá‹­áˆ á‰ á‰‹áˆšáŠá‰µ áŠ á‹­á‰€áˆ˜áŒ¥áˆá¢'
      : 'The photo is for this demo only; it is not uploaded or permanently stored.',
    photoPermissionDenied: isAmharic
      ? 'áŽá‰¶ áˆˆáˆ˜áˆáˆ¨áŒ¥ á‹¨áŒ‹áˆˆáˆª áˆá‰ƒá‹µ á‹«áˆµáˆáˆáŒ‹áˆá¢'
      : 'Gallery permission is needed to choose a photo.',
    profilePictureRequired: isAmharic
      ? 'áŠ¥á‰£áŠ­á‹Ž á‹¨áˆ˜áŒˆáˆˆáŒ« áŽá‰¶ á‹­áˆáˆ¨áŒ¡á¢'
      : 'Choose a profile picture to continue.',
    photoSelectionFailed: isAmharic
      ? 'áŽá‰¶á‹áŠ• áˆ˜áˆáˆ¨áŒ¥ áŠ áˆá‰°á‰»áˆˆáˆá¢ áŠ¥á‰£áŠ­á‹Ž áŠ¥áŠ•á‹°áŒˆáŠ“ á‹­áˆžáŠ­áˆ©á¢'
      : 'Could not select the photo. Please try again.',
    unsupportedPhotoFormat: isAmharic
      ? 'áŠ¥á‰£áŠ­á‹Ž JPG á‹ˆá‹­áˆ PNG áŽá‰¶ á‹­áˆáˆ¨áŒ¡á¢'
      : 'Choose a JPG or PNG photo.',
    specialty: isAmharic ? 'á‹¨áŒ¥áŒˆáŠ“ áˆá‹© á‰½áˆŽá‰³' : 'Repair specialty',
    specialties: isAmharic ? 'á‹¨áŒ¥áŒˆáŠ“ áˆá‹© á‰½áˆŽá‰³á‹Žá‰½' : 'Repair specialties',
    add: isAmharic ? 'áŒ¨áˆáˆ­' : 'Add',
    removeSpecialty: isAmharic ? 'áˆá‹© á‰½áˆŽá‰³áŠ• áŠ áˆµá‹ˆáŒá‹µ' : 'Remove specialty',
    serviceLocation: isAmharic ? 'á‹¨áŠ áŒˆáˆáŒáˆŽá‰µ á‰¦á‰³' : 'Service Location',
    emptySpecialty: isAmharic
      ? 'áŠ¥á‰£áŠ­á‹Ž á‹¨áŒ¥áŒˆáŠ“ áˆá‹© á‰½áˆŽá‰³ á‹«áˆµáŒˆá‰¡á¢'
      : 'Enter a repair specialty.',
    duplicateSpecialty: isAmharic
      ? 'á‹­áˆ… áˆá‹© á‰½áˆŽá‰³ áŠ áˆµá‰€á‹µáˆž á‰°áŒ¨áˆáˆ¯áˆá¢'
      : 'This specialty has already been added.',
    serviceLocationPlaceholder: isAmharic
      ? 'áˆˆáˆáˆ³áˆŒ á‹¨á‹²áˆ‹ á‹©áŠ’á‰¨áˆ­áˆ²á‰² áŠ áŠ«á‰£á‰¢'
      : 'e.g. In front of Dillayte Hotel',
    profileHint: isAmharic
      ? 'á‹¨á‰´áŠ­áŠ’áˆ»áŠ• áˆ˜áŒˆáˆˆáŒ«á‹Žá‰½ áŠ¨áˆ˜áˆ¨áŒ‹áŒˆáŒ£á‰¸á‹ á‰ áŠá‰µ á‰ áŠ áˆµá‰°á‹³á‹³áˆª áˆ˜áŒˆáˆáŒˆáˆ áŠ áˆˆá‰£á‰¸á‹á¢'
      : 'An Admin must review technician profiles before verification.',
    demoNotice: isTechnician
      ? isAmharic
        ? 'á‹¨á‰´áŠ­áŠ’áˆ»áŠ• áˆá‹áŒˆá‰£ á‹¨áŠá‰µ áŒˆáŒ½ áˆ›áˆ³á‹« á‰¥á‰» áŠá‹á¢ áŠ¥á‹áŠá‰°áŠ› áˆ˜áˆˆá‹« áŠ á‹­áˆáŒ áˆ­áˆá¤ á‹¨áŠ áˆµá‰°á‹³á‹³áˆª áˆ›áˆ¨áŒ‹áŒˆáŒ«áˆ áŠ áˆá‰°áŠ¨áŠ“á‹ˆáŠáˆá¢'
        : 'Technician registration is a frontend demo. No account is created, and Admin verification is not performed.'
      : isAmharic
        ? 'á‹­áˆ… á‹¨áŠá‰µ áŒˆáŒ½ áˆ›áˆ³á‹« áŠá‹á¢ áŠ¥á‹áŠá‰°áŠ› áˆ˜áˆˆá‹« áŠ á‹­áˆáŒ áˆ­áˆ áŠ¥áŠ“ áˆ˜áˆ¨áŒƒá‹Ž áŠ á‹­áˆ‹áŠ­áˆá¢'
        : 'This is a frontend demo. No account is created and your details are not sent.',
  };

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
        ? 'áˆ™áˆ‰ áˆµáˆá‹ŽáŠ• á‹«áˆµáŒˆá‰¡á¢'
        : 'Please enter your full name.';
    }

    const cleanPhone = phone.replace(/\s/g, '');
    if (!/^9\d{8}$/.test(cleanPhone)) {
      newErrors.phone = isAmharic
        ? 'á‰µáŠ­áŠ­áˆˆáŠ› 9 áŠ áˆƒá‹ áˆµáˆáŠ­ á‹«áˆµáŒˆá‰¡á¢'
        : 'Enter a valid 9-digit Ethiopian mobile number.';
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address.';
    }

    if (password.length < 8) {
      newErrors.password = isAmharic
        ? 'á‹¨á‹­áˆˆá á‰ƒáˆ‰ á‰¢á‹«áŠ•áˆµ 8 áŠá‹°áˆ‹á‰µ á‹­áˆáŠ•á¢'
        : 'Password must contain at least 8 characters.';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = isAmharic
        ? 'á‹¨á‹­áˆˆá á‰ƒáˆŽá‰½ áŠ á‹­áˆ˜áˆ³áˆ°áˆ‰áˆá¢'
        : 'Passwords do not match.';
    }

    if (!acceptedTerms) {
      newErrors.terms = isAmharic
        ? 'á‹¨áŠ áŒˆáˆáŒáˆŽá‰µ á‹áˆ‰áŠ• á‹­á‰€á‰ áˆ‰á¢'
        : 'You must accept the terms to continue.';
    }

    if (isTechnician) {
      if (!profilePictureUri) {
        newErrors.profilePicture = labels.profilePictureRequired;
      }
      if (specialties.length === 0) {
        newErrors.specialties = isAmharic
          ? 'á‰¢á‹«áŠ•áˆµ áŠ áŠ•á‹µ á‹¨áŒ¥áŒˆáŠ“ áˆá‹© á‰½áˆŽá‰³ á‹«áˆµáŒˆá‰¡á¢'
          : 'Add at least one repair specialty.';
      }
      if (!serviceLocation.trim()) {
        newErrors.serviceLocation = isAmharic
          ? 'á‹¨áŠ áŒˆáˆáŒáˆŽá‰µ á‰¦á‰³á‹ŽáŠ• á‹«áˆµáŒˆá‰¡á¢'
          : 'Enter your service location.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = () => {
    if (!validateForm()) return;
    if (isTechnician && !profilePictureUri) {
      setErrors((current) => ({
        ...current,
        profilePicture: labels.profilePictureRequired,
      }));
      return;
    }

    const registration: DemoAccountRegistration = {
      accountType,
      fullName: fullName.trim(),
      phone: phone.replace(/\s/g, ''),
      email: email.trim(),
      ...(isTechnician && profilePictureUri
        ? {
            technicianProfile: {
              specialties,
              serviceLocation: serviceLocation.trim(),
            profilePictureUri,
            },
          }
        : {}),
    };
    onRegister(registration);
  };

  const handlePickProfilePicture = async () => {
    setProfilePictureMessage('');
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setProfilePictureMessage(labels.photoPermissionDenied);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) return;

      const asset = result.assets[0];
      if (!asset) {
        setProfilePictureMessage(labels.photoSelectionFailed);
        return;
      }

      const mimeType = asset.mimeType?.toLowerCase();
      const isJpegOrPng = mimeType
        ? ['image/jpeg', 'image/jpg', 'image/png'].includes(mimeType)
        : /\.(jpe?g|png)$/i.test(asset.fileName ?? '');
      if (!isJpegOrPng) {
        setProfilePictureMessage(labels.unsupportedPhotoFormat);
        return;
      }

      setProfilePictureUri(asset.uri);
      setErrors((current) => ({ ...current, profilePicture: '' }));
    } catch {
      setProfilePictureMessage(labels.photoSelectionFailed);
    }
  };

  const handleRemoveProfilePicture = () => {
    setProfilePictureUri(null);
    setProfilePictureMessage('');
  };

  const handleAddSpecialty = () => {
    const specialty = specialtyInput.trim();
    if (!specialty) {
      setErrors((current) => ({
        ...current,
        specialties: labels.emptySpecialty,
      }));
      return;
    }

    if (
      specialties.some(
        (existing) => existing.toLowerCase() === specialty.toLowerCase(),
      )
    ) {
      setErrors((current) => ({
        ...current,
        specialties: labels.duplicateSpecialty,
      }));
      return;
    }

    setSpecialties((current) => [...current, specialty]);
    setSpecialtyInput('');
    setErrors((current) => ({ ...current, specialties: '' }));
  };

  const handleRemoveSpecialty = (specialtyToRemove: string) => {
    setSpecialties((current) =>
      current.filter((specialty) => specialty !== specialtyToRemove),
    );
  };

  const errorText = (message?: string) => {
    if (!message) return null;
    return <Text style={styles.errorText}>{message}</Text>;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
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
              <Text style={styles.backText}>â† {labels.back}</Text>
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
                <Text style={styles.languageText}>áŠ áˆ›</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.brand}>
            <View style={styles.logo}>
              <Text style={styles.logoIcon}>âŒ‚</Text>
            </View>
            <View style={styles.brandCopy}>
              <Text style={styles.brandName}>Fix-Mate</Text>
              <Text style={styles.location}>Dilla, Ethiopia</Text>
            </View>
            <View style={styles.accountTypeBadge}>
              <Text style={styles.accountTypeBadgeText}>
                {labels.accountType}
              </Text>
            </View>
          </View>

          <View style={styles.introduction}>
            <Text style={styles.title}>{labels.title}</Text>
            <Text style={styles.subtitle}>{labels.subtitle}</Text>
          </View>

          <View style={styles.demoNotice}>
            <Text style={styles.demoNoticeText}>{labels.demoNotice}</Text>
          </View>

          <View style={styles.formCard}>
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
              <Text style={styles.fieldLabel}>{labels.email}</Text>
              <TextInput
                accessibilityLabel={labels.email}
                style={styles.input}
                placeholder="name@example.com"
                placeholderTextColor={colors.slate400}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              {errorText(errors.email)}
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
                  <Text style={styles.passwordMatch}>âœ“ Passwords match</Text>
                )}
            </View>

            {isTechnician && (
              <View style={styles.technicianProfileCard}>
                <Text style={styles.technicianProfileTitle}>
                  {labels.technicianProfile}
                </Text>
                <Text style={styles.technicianProfileHint}>
                  {labels.profileHint}
                </Text>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    {labels.profilePicture} *
                  </Text>
                  <View style={styles.profilePictureRow}>
                    <View style={styles.profilePicturePreview}>
                      {profilePictureUri ? (
                        <Image
                          accessibilityLabel={labels.profilePicture}
                          source={{ uri: profilePictureUri }}
                          style={styles.profilePictureImage}
                        />
                      ) : (
                        <Text style={styles.profilePicturePlaceholder}>+</Text>
                      )}
                    </View>
                    <View style={styles.profilePictureActions}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={handlePickProfilePicture}
                        style={({ pressed }) => [
                          styles.profilePictureButton,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.profilePictureButtonText}>
                          {profilePictureUri
                            ? labels.changePhoto
                            : labels.choosePhoto}
                        </Text>
                      </Pressable>
                      {profilePictureUri && (
                        <Pressable
                          accessibilityRole="button"
                          onPress={handleRemoveProfilePicture}
                          style={styles.removePhotoButton}
                        >
                          <Text style={styles.removePhotoButtonText}>
                            {labels.removePhoto}
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                  <Text style={styles.profilePictureNote}>
                    {labels.photoDemoNote}
                  </Text>
                  {errorText(errors.profilePicture)}
                  {errorText(profilePictureMessage)}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    {labels.specialties} *
                  </Text>
                  <View style={styles.specialtyEntryRow}>
                    <TextInput
                      accessibilityLabel={labels.specialty}
                      style={[styles.input, styles.specialtyInput]}
                      placeholder={labels.specialty}
                      placeholderTextColor={colors.slate400}
                      value={specialtyInput}
                      onChangeText={setSpecialtyInput}
                      autoCapitalize="sentences"
                      onSubmitEditing={handleAddSpecialty}
                      returnKeyType="done"
                    />
                    <Pressable
                      accessibilityRole="button"
                      onPress={handleAddSpecialty}
                      style={({ pressed }) => [
                        styles.addSpecialtyButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.addSpecialtyButtonText}>
                        {labels.add}
                      </Text>
                    </Pressable>
                  </View>
                  {specialties.length > 0 && (
                    <View style={styles.specialtyTagList}>
                      {specialties.map((specialty) => (
                        <View key={specialty} style={styles.specialtyTag}>
                          <Text style={styles.specialtyTagText}>
                            {specialty}
                          </Text>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`${labels.removeSpecialty}: ${specialty}`}
                            onPress={() => handleRemoveSpecialty(specialty)}
                            hitSlop={6}
                            style={styles.removeSpecialtyButton}
                          >
                            <Text style={styles.removeSpecialtyButtonText}>
                              Ã—
                            </Text>
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  )}
                  {errorText(errors.specialties)}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    {labels.serviceLocation} *
                  </Text>
                  <TextInput
                    accessibilityLabel={labels.serviceLocation}
                    style={styles.input}
                    placeholder={labels.serviceLocationPlaceholder}
                    placeholderTextColor={colors.slate400}
                    value={serviceLocation}
                    onChangeText={setServiceLocation}
                    autoCapitalize="words"
                  />
                  {errorText(errors.serviceLocation)}
                </View>
              </View>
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
                  {acceptedTerms && <Text style={styles.checkmark}>âœ“</Text>}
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
              <Text style={styles.primaryButtonText}>{labels.create} â†’</Text>
            </Pressable>
          </View>

          <View style={styles.loginPrompt}>
            <Text style={styles.loginPromptText}>{labels.already} </Text>
            <Pressable accessibilityRole="button" onPress={onLogin}>
              <Text style={styles.loginPromptLink}>{labels.login}</Text>
            </Pressable>
          </View>

          <Text style={styles.footer}>Fix-Mate â€¢ Dilla, Ethiopia</Text>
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

const styles = StyleSheet.create({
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
    width: '100%',
  },
  scrollContent: {
    alignSelf: 'center',
    flexGrow: 1,
    maxWidth: 1000,
    paddingBottom: 32,
    paddingHorizontal: 24,
    paddingTop: 16,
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
  accountTypeBadge: {
    backgroundColor: colors.paleGreen,
    borderRadius: 999,
    marginLeft: 'auto',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  accountTypeBadgeText: {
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
  demoNotice: {
    backgroundColor: colors.lavender,
    borderRadius: 12,
    marginBottom: 14,
    padding: 12,
  },
  demoNoticeText: {
    color: colors.navy,
    fontSize: 12,
    lineHeight: 18,
  },
  formCard: {
    backgroundColor: colors.white,
    borderColor: '#F1F5F9',
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    width: '100%',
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
  technicianProfileCard: {
    backgroundColor: colors.lavender,
    borderRadius: 12,
    marginBottom: 14,
    padding: 12,
  },
  technicianProfileTitle: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  technicianProfileHint: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
    marginTop: 4,
  },
  profilePictureRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  profilePicturePreview: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.slate200,
    borderRadius: 44,
    borderWidth: 1,
    height: 88,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 88,
  },
  profilePictureImage: {
    height: '100%',
    width: '100%',
  },
  profilePicturePlaceholder: {
    color: colors.slate400,
    fontSize: 32,
    fontWeight: '300',
  },
  profilePictureActions: {
    alignItems: 'flex-start',
    marginLeft: 14,
  },
  profilePictureButton: {
    backgroundColor: colors.teal,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  profilePictureButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  removePhotoButton: {
    marginTop: 8,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  removePhotoButtonText: {
    color: colors.red600,
    fontSize: 13,
    fontWeight: '600',
  },
  profilePictureNote: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  specialtyEntryRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  specialtyInput: {
    flex: 1,
  },
  addSpecialtyButton: {
    alignItems: 'center',
    backgroundColor: colors.teal,
    borderRadius: 999,
    justifyContent: 'center',
    marginLeft: 8,
    minHeight: 44,
    paddingHorizontal: 16,
  },
  addSpecialtyButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  specialtyTagList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  specialtyTag: {
    alignItems: 'center',
    backgroundColor: colors.paleGreen,
    borderRadius: 999,
    flexDirection: 'row',
    maxWidth: '100%',
    paddingLeft: 10,
    paddingRight: 4,
    paddingVertical: 5,
  },
  specialtyTagText: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '600',
  },
  removeSpecialtyButton: {
    alignItems: 'center',
    height: 28,
    justifyContent: 'center',
    marginLeft: 2,
    width: 28,
  },
  removeSpecialtyButtonText: {
    color: colors.teal,
    fontSize: 20,
    lineHeight: 22,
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


