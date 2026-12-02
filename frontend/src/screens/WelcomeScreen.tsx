import { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type WelcomeScreenProps = {
  onLogin: () => void;
  onRegister: () => void;
};

export default function WelcomeScreen({
  onLogin,
  onRegister,
}: WelcomeScreenProps) {
  const [language, setLanguage] = useState<'en' | 'am'>('en');
  const isAmharic = language === 'am';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logo}>
            <Text style={styles.logoIcon}>🔧</Text>
          </View>
          <Text style={styles.brand}>Fix-Mate</Text>
          <View style={styles.languageSelector}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Switch to English"
              accessibilityState={{ selected: language === 'en' }}
              hitSlop={8}
              onPress={() => setLanguage('en')}
              style={styles.languageButton}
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
            <Text style={styles.languageDivider}>|</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Switch to Amharic"
              accessibilityState={{ selected: language === 'am' }}
              hitSlop={8}
              onPress={() => setLanguage('am')}
              style={styles.languageButton}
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

        <View style={styles.content}>
          <Text style={styles.tag}>
            {isAmharic ? 'የቤት ጥገና በቀላሉ' : 'HOME REPAIR MADE SIMPLE'}
          </Text>
          <Text style={styles.title}>
            {isAmharic
              ? 'ቤትዎን በብልሃት\nያስተካክሉ።'
              : 'Fix Your Home,\nthe Smarter Way.'}
          </Text>
          <Text style={styles.description}>
            {isAmharic
              ? 'ተግባራዊ የጥገና መመሪያ ያግኙ ወይም ከአካባቢዎ ታማኝ ቴክኒሻን ጋር ይገናኙ።'
              : 'Get practical repair guidance or connect with a local technician you can trust.'}
          </Text>

          <View style={styles.illustration}>
            <Text style={styles.house}>🏠</Text>
            <Text style={styles.tools}>🔨  🔧  🪛</Text>
            <Text style={styles.illustrationText}>
              {isAmharic
                ? 'ቤትዎ ተገቢው እንክብካቤ ይገባዋል።'
                : 'Your home deserves the right care.'}
            </Text>
          </View>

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
  background: '#FAF8FF',
  navy: '#173B57',
  mint: '#75D6BC',
  white: '#FFFFFF',
  paleBlue: '#E2E7FF',
  lightText: '#E2E8F0',
  mutedText: '#CBD5E1',
} as const;

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  container: {
    alignSelf: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    maxWidth: 650,
    paddingHorizontal: 22,
    paddingVertical: 28,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 35,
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
  brand: {
    color: colors.navy,
    fontSize: 23,
    fontWeight: '700',
    marginLeft: 10,
  },
  language: {
    color: colors.navy,
    fontSize: 14,
  },
  languageSelector: {
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 'auto',
  },
  languageButton: {
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  languageSelected: {
    fontWeight: '700',
  },
  languageUnselected: {
    opacity: 0.65,
  },
  languageDivider: {
    color: colors.navy,
  },
  content: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 24,
    padding: 25,
  },
  tag: {
    color: colors.mint,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 18,
    textAlign: 'center',
  },
  title: {
    color: colors.white,
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 43,
    textAlign: 'center',
  },
  description: {
    color: colors.lightText,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 25,
    marginTop: 15,
    textAlign: 'center',
  },
  illustration: {
    alignItems: 'center',
    backgroundColor: colors.paleBlue,
    borderRadius: 18,
    marginBottom: 25,
    padding: 22,
    width: '100%',
  },
  house: {
    fontSize: 76,
  },
  tools: {
    fontSize: 28,
    marginTop: 8,
  },
  illustrationText: {
    color: colors.navy,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
  },
  loginButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 13,
    padding: 16,
    width: '100%',
  },
  loginText: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '700',
  },
  registerButton: {
    alignItems: 'center',
    borderColor: colors.white,
    borderRadius: 12,
    borderWidth: 2,
    padding: 15,
    width: '100%',
  },
  registerText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '700',
  },
  footer: {
    color: colors.white,
    fontWeight: '600',
    marginTop: 28,
    textAlign: 'center',
  },
  location: {
    color: colors.mutedText,
    fontSize: 12,
    marginTop: 8,
  },
  pressed: {
    opacity: 0.8,
  },
});
