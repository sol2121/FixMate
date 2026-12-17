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
import type { AccountRole } from '../types/account';
import { colors as themeColors, roleConfig } from '../theme/tokens';

type AccountTypeSelectionScreenProps = {
  selectedAccountType: AccountRole | null;
  mode: 'login' | 'register';
  onSelectAccountType: (accountType: AccountRole) => void;
  onContinue: (accountType: AccountRole) => void;
  onBack: () => void;
};

export default function AccountTypeSelectionScreen({
  selectedAccountType,
  mode,
  onSelectAccountType,
  onContinue,
  onBack,
}: AccountTypeSelectionScreenProps) {
  const [language, setLanguage] = useState<'en' | 'am'>('en');
  const { width } = useWindowDimensions();
  const isAmharic = language === 'am';
  const isDesktop = width >= 1024;
  const isLogin = mode === 'login';

  const accountTypes: {
    type: AccountRole;
    icon: string;
    title: string;
    description: string;
  }[] = [
    {
      type: 'customer',
      icon: '⌂',
      title: isAmharic ? 'ደንበኛ' : 'Customer',
      description: isAmharic
        ? 'የቤት ጥገና መመሪያ ያግኙ።\nበአካባቢዎ ያሉ ቴክኒሻኖችን ያግኙ።\nየአገልግሎት ጥያቄዎችን ይላኩ እና ይከታተሉ።'
        : 'Find household repair guidance.\nFind local technicians.\nSubmit and track service requests.',
    },
    {
      type: 'technician',
      icon: '🔧',
      title: isAmharic ? 'ቴክኒሻን' : 'Technician',
      description: isAmharic
        ? 'የቤት ጥገና አገልግሎት ያቅርቡ።\nየቴክኒሻን መገለጫ ይፍጠሩ።\nየአገልግሎት ጥያቄዎችን ይቀበሉ እና ያስተዳድሩ።'
        : 'Offer household repair services.\nCreate a technician profile.\nReceive and manage service requests.',
    },
    ...(isLogin
      ? [
          {
            type: 'admin' as const,
            icon: '⌘',
            title: isAmharic ? 'አስተዳዳሪ' : 'Admin',
            description: isAmharic
              ? 'ወደ አስተዳዳሪ ማሳያ ለመግባት ብቻ።'
              : 'Login only for the Admin demo dashboard.',
          },
        ]
      : []),
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: width < 400 ? 16 : width >= 1024 ? 40 : 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, isDesktop && styles.containerDesktop]}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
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
              <Text style={styles.logoIcon}>🔧</Text>
            </View>
            <Text style={styles.brandName}>Fix-Mate</Text>
          </View>

          <Text style={styles.eyebrow}>
            {isAmharic
              ? isLogin
                ? 'መግቢያ'
                : 'ምዝገባ'
              : isLogin
                ? 'LOGIN'
                : 'REGISTRATION'}
          </Text>
          <Text style={styles.title}>
            {isAmharic
              ? isLogin
                ? 'የመግቢያ አይነት ይምረጡ'
                : 'የመለያ አይነት ይምረጡ'
              : isLogin
                ? 'Choose how to log in'
                : 'Choose your account type'}
          </Text>
          <Text style={styles.subtitle}>
            {isAmharic
              ? isLogin
                ? 'ለFix-Mate የመግቢያ አይነትዎን ይምረጡ።'
                : 'ለFix-Mate የሚፈልጉትን የመለያ አይነት ይምረጡ።'
              : isLogin
                ? 'Choose the account type you want to use.'
                : 'Select how you would like to use Fix-Mate.'}
          </Text>

          <View
            style={[
              styles.options,
              isDesktop && styles.optionsDesktop,
            ]}
          >
            {accountTypes.map((option) => {
              const isSelected = selectedAccountType === option.type;
              const roleTone = roleConfig[option.type];

              return (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityLabel={`${option.title}. ${option.description.replace(/\n/g, ' ')}`}
                  accessibilityState={{ checked: isSelected }}
                  key={option.type}
                  onPress={() => onSelectAccountType(option.type)}
                  style={({ pressed }) => [
                    styles.optionCard,
                    isDesktop && styles.optionCardDesktop,
                    isSelected && {
                      backgroundColor: roleTone.softBg,
                      borderColor: roleTone.accent,
                      borderWidth: 1.5,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.optionIconWrap,
                      { backgroundColor: roleTone.softBg },
                      isSelected && styles.optionIconWrapSelected,
                    ]}
                  >
                    <Text style={styles.optionIcon}>{roleTone.icon}</Text>
                  </View>
                  <View style={styles.optionCopy}>
                    <View style={styles.optionTitleRow}>
                      <Text style={styles.optionTitle}>{option.title}</Text>
                      <View
                        style={[
                          styles.roleTag,
                          {
                            backgroundColor: isSelected
                              ? themeColors.white
                              : roleTone.softBg,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.roleTagText,
                            { color: roleTone.accent },
                          ]}
                        >
                          {option.type.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.optionDescription}>
                      {option.description}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      isSelected && { borderColor: roleTone.accent },
                    ]}
                  >
                    {isSelected && (
                      <View
                        style={[
                          styles.radioDot,
                          { backgroundColor: roleTone.accent },
                        ]}
                      />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.demoNotice}>
            <Text style={styles.demoNoticeTitle}>
            {isAmharic ? 'የፊት ገጽ ማሳያ' : 'Frontend demo'}
            </Text>
            <Text style={styles.demoNoticeText}>
              {isAmharic
              ? isLogin
                ? 'መግቢያ ለማሳያ ብቻ ነው፤ ከእውነተኛ ማረጋገጫ ጋር አልተገናኘም።'
                : 'የመለያ ምርጫ እና ምዝገባ ከእውነተኛ የማረጋገጫ አገልግሎት ጋር አልተገናኙም።'
              : isLogin
                ? 'Login is demo-only and is not connected to authentication.'
                : 'Account selection and registration are not connected to real authentication.'}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: selectedAccountType === null }}
            disabled={selectedAccountType === null}
            onPress={() => {
              if (selectedAccountType) onContinue(selectedAccountType);
            }}
            style={({ pressed }) => [
              styles.continueButton,
              selectedAccountType === null && styles.continueButtonDisabled,
              pressed && selectedAccountType !== null && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.continueButtonText,
                selectedAccountType === null &&
                  styles.continueButtonTextDisabled,
              ]}
            >
              {isAmharic
                ? isLogin
                  ? 'ወደ መግቢያ ቀጥል →'
                  : 'ቀጥል →'
                : isLogin
                  ? 'Continue to login →'
                  : 'Continue →'}
            </Text>
          </Pressable>
        </View>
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
  paleTeal: '#E8F6F2',
  border: '#E2E8F0',
  slate100: '#F1F5F9',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
} as const;

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    paddingBottom: 28,
    paddingVertical: 24,
  },
  container: {
    maxWidth: 680,
    paddingTop: 16,
    width: '100%',
  },
  containerDesktop: {
    maxWidth: 980,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backButton: {
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  backText: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  languageToggle: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 3,
  },
  languageOption: {
    borderRadius: 999,
    minHeight: 44,
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 11,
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
    marginBottom: 26,
    marginTop: 18,
  },
  logo: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 12,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  logoIcon: {
    fontSize: 22,
  },
  brandName: {
    color: colors.navy,
    fontSize: 20,
    fontWeight: '800',
    marginLeft: 10,
  },
  eyebrow: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: colors.navy,
    fontSize: 26,
    fontWeight: '800',
    marginTop: 7,
  },
  subtitle: {
    color: colors.slate600,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  options: {
    gap: 12,
    marginTop: 22,
  },
  optionsDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  optionCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flexGrow: 1,
    minHeight: 116,
    flexDirection: 'row',
    padding: 16,
    width: '100%',
  },
  optionCardDesktop: {
    width: '48%',
  },
  optionCardSelected: {
    backgroundColor: colors.paleTeal,
    borderColor: colors.teal,
  },
  optionIconWrap: {
    alignItems: 'center',
    backgroundColor: colors.slate100,
    borderRadius: 12,
    height: 48,
    justifyContent: 'center',
    marginRight: 13,
    width: 48,
  },
  optionIconWrapSelected: {
    backgroundColor: colors.white,
  },
  optionIcon: {
    color: colors.navy,
    fontSize: 25,
    fontWeight: '700',
  },
  optionCopy: {
    flex: 1,
  },
  optionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  roleTag: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  roleTagText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  optionTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
  optionDescription: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
  radio: {
    alignItems: 'center',
    borderColor: colors.slate400,
    borderRadius: 10,
    borderWidth: 1.5,
    height: 20,
    justifyContent: 'center',
    marginLeft: 10,
    width: 20,
  },
  radioSelected: {
    borderColor: colors.teal,
  },
  radioDot: {
    backgroundColor: colors.teal,
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  demoNotice: {
    backgroundColor: colors.paleLavender,
    borderRadius: 12,
    marginTop: 18,
    padding: 13,
  },
  demoNoticeTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  demoNoticeText: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  continueButton: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 18,
    minHeight: 50,
    paddingHorizontal: 16,
  },
  continueButtonDisabled: {
    backgroundColor: colors.slate100,
  },
  continueButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  continueButtonTextDisabled: {
    color: colors.slate400,
  },
  pressed: {
    opacity: 0.8,
  },
});
