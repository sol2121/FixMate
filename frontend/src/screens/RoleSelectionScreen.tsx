import { useThemedStyles } from '../theme/ThemeContext';
import { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { AccountRole } from '../types/accountRole';

type RoleSelectionScreenProps = {
  onContinue: (role: AccountRole) => void;
};

const roles: {
  id: AccountRole;
  title: string;
  icon: string;
  description: string;
}[] = [
  {
    id: 'customer',
    title: 'Customer',
    icon: '⌂',
    description: 'Request repairs, track service, and explore helpful guides.',
  },
  {
    id: 'technician',
    title: 'Technician',
    icon: '🔧',
    description: 'Review incoming requests and manage assigned demo jobs.',
  },
  {
    id: 'admin',
    title: 'Admin',
    icon: '▦',
    description: 'Preview platform management and reporting tools.',
  },
];

export default function RoleSelectionScreen({
  onContinue,
}: RoleSelectionScreenProps) {
  const styles = useThemedStyles(baseStyles);
  const [selectedRole, setSelectedRole] = useState<AccountRole | null>(null);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.brand}>
            <View style={styles.logo}>
              <Text style={styles.logoIcon}>🔧</Text>
            </View>
            <Text style={styles.brandName}>FixMate</Text>
          </View>

          <Text style={styles.eyebrow}>WELCOME TO FIXMATE</Text>
          <Text style={styles.title}>How will you use FixMate?</Text>
          <Text style={styles.subtitle}>
            Choose a role to continue to its demo sign-in.
          </Text>

          <View style={styles.roleList}>
            {roles.map((role) => {
              const isSelected = selectedRole === role.id;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  key={role.id}
                  onPress={() => setSelectedRole(role.id)}
                  style={({ pressed }) => [
                    styles.roleCard,
                    isSelected && styles.roleCardSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.roleIconBox,
                      isSelected && styles.roleIconBoxSelected,
                    ]}
                  >
                    <Text style={styles.roleIcon}>{role.icon}</Text>
                  </View>
                  <View style={styles.roleCopy}>
                    <Text style={styles.roleTitle}>{role.title}</Text>
                    <Text style={styles.roleDescription}>
                      {role.description}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      isSelected && styles.radioSelected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioDot} />}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.demoNotice}>
            <Text style={styles.demoNoticeTitle}>Frontend demo only</Text>
            <Text style={styles.demoNoticeText}>
              Role selection previews a dashboard; it does not authenticate
              anyone or grant real permissions.
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: selectedRole === null }}
            disabled={selectedRole === null}
            onPress={() => {
              if (selectedRole) onContinue(selectedRole);
            }}
            style={({ pressed }) => [
              styles.continueButton,
              selectedRole === null && styles.continueButtonDisabled,
              pressed && selectedRole !== null && styles.pressed,
            ]}
          >
            <Text style={styles.continueButtonText}>Continue →</Text>
          </Pressable>
          <Text style={styles.footer}>Your Home. Your Solution. FixMate.</Text>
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
  paleTeal: '#E8F7F2',
  slate200: '#E2E8F0',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
} as const;

const baseStyles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  container: {
    maxWidth: 560,
    width: '100%',
  },
  brand: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 38,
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
    fontSize: 23,
  },
  brandName: {
    color: colors.navy,
    fontSize: 22,
    fontWeight: '800',
    marginLeft: 11,
  },
  eyebrow: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: colors.navy,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 9,
  },
  subtitle: {
    color: colors.slate600,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 23,
    marginTop: 7,
  },
  roleList: {
    gap: 12,
  },
  roleCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.slate200,
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: 'row',
    minHeight: 94,
    padding: 15,
  },
  roleCardSelected: {
    backgroundColor: colors.paleTeal,
    borderColor: colors.teal,
  },
  roleIconBox: {
    alignItems: 'center',
    backgroundColor: '#EFF4FA',
    borderRadius: 12,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  roleIconBoxSelected: {
    backgroundColor: colors.white,
  },
  roleIcon: {
    color: colors.navy,
    fontSize: 25,
    fontWeight: '700',
  },
  roleCopy: {
    flex: 1,
    marginHorizontal: 13,
  },
  roleTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
  roleDescription: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
  radio: {
    alignItems: 'center',
    borderColor: colors.slate400,
    borderRadius: 10,
    borderWidth: 1.5,
    height: 20,
    justifyContent: 'center',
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
    backgroundColor: '#EEF4FA',
    borderRadius: 12,
    marginTop: 20,
    padding: 14,
  },
  demoNoticeTitle: {
    color: colors.navy,
    fontSize: 13,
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
    marginTop: 16,
    paddingVertical: 15,
  },
  continueButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  continueButtonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  footer: {
    color: colors.slate400,
    fontSize: 12,
    marginTop: 22,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
