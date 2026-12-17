import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n';
import { colors, fontFamily, radii } from '../theme/tokens';

export function LanguageToggle() {
  const { language, setLanguage } = useI18n();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: language === 'en' }}
        onPress={() => setLanguage('en')}
        style={[styles.btn, language === 'en' && styles.btnActive]}
      >
        <Text style={[styles.text, language === 'en' && styles.textActive]}>
          EN
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: language === 'am' }}
        onPress={() => setLanguage('am')}
        style={[styles.btn, language === 'am' && styles.btnActive]}
      >
        <Text style={[styles.text, language === 'am' && styles.textActive]}>
          አማ
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 3,
  },
  btn: {
    borderRadius: radii.pill,
    minHeight: 36,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  btnActive: {
    backgroundColor: colors.primary,
  },
  text: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: 12,
    fontWeight: '800',
  },
  textActive: {
    color: colors.white,
  },
});
