import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/FormControls';
import { Screen } from '../components/Screen';
import { colors, fontFamily, radii, typography } from '../theme/tokens';
import { TextInput } from 'react-native';

export default function ForgotPasswordRoute() {
  const [identifier, setIdentifier] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  return (
    <Screen
      title="Forgot password"
      subtitle="Password reset will use the planned SMS and email channels. This screen only checks that a contact value is present."
      onBack={() => router.back()}
    >
      {sent ? (
        <View style={styles.card}>
          <Text style={styles.title}>Check your messages</Text>
          <Text style={styles.body}>
            No reset message was sent. Connect the SMS gateway before this flow
            can notify a real account.
          </Text>
          <AppButton label="Back to login" onPress={() => router.push('/login')} />
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.label}>Email or phone number</Text>
          <TextInput
            accessibilityLabel="Email or phone number"
            onChangeText={(value) => {
              setIdentifier(value);
              setError('');
            }}
            placeholder="+251 or email"
            placeholderTextColor={colors.secondaryText}
            style={styles.input}
            value={identifier}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <AppButton
            label="Send reset help"
            onPress={() => {
              if (!identifier.trim()) {
                setError('Enter the email or phone number on the account.');
                return;
              }
              setSent(true);
            }}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: 12,
    padding: 16,
  },
  title: {
    color: colors.mainText,
    fontFamily,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
  body: {
    color: colors.secondaryText,
    fontFamily,
    lineHeight: 20,
  },
  label: {
    color: colors.mainText,
    fontFamily,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  input: {
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.mainText,
    fontFamily,
    minHeight: 48,
    paddingHorizontal: 12,
  },
  error: { color: colors.error, fontFamily, fontSize: 13 },
});
