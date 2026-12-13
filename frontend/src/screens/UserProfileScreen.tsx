import { useThemedStyles } from '../theme/ThemeContext';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type UserProfileScreenProps = {
  onBack: () => void;
  onOpenRequests: () => void;
  onOpenNotifications: () => void;
  onSignOut: () => void;
};

type DemoProfile = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
};

type ProfileField = keyof DemoProfile;
type ProfileErrors = Partial<Record<ProfileField, string>>;

const initialDemoProfile: DemoProfile = {
  fullName: 'Samira Demo',
  email: 'demo.customer@example.test',
  phone: '+251 9XX XXX XXX',
  location: 'Dilla, Ethiopia',
};

function getInitials(fullName: string) {
  return (
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toLocaleUpperCase())
      .join('') || 'U'
  );
}

function ProfileSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const styles = useThemedStyles(baseStyles);
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function InformationRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  const styles = useThemedStyles(baseStyles);
  return (
    <View style={styles.informationRow}>
      <Text style={styles.informationLabel}>{label}</Text>
      <Text style={styles.informationValue}>{value}</Text>
    </View>
  );
}

function ShortcutRow({
  icon,
  title,
  description,
  onPress,
}: {
  icon: string;
  title: string;
  description: string;
  onPress: () => void;
}) {
  const styles = useThemedStyles(baseStyles);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.shortcutRow,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.shortcutIcon}>
        <Text style={styles.shortcutIconText}>{icon}</Text>
      </View>
      <View style={styles.shortcutCopy}>
        <Text style={styles.shortcutTitle}>{title}</Text>
        <Text style={styles.shortcutDescription}>{description}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export default function UserProfileScreen({
  onBack,
  onOpenRequests,
  onOpenNotifications,
  onSignOut,
}: UserProfileScreenProps) {
  const styles = useThemedStyles(baseStyles);
  const [profile, setProfile] = useState(initialDemoProfile);
  const [draft, setDraft] = useState(initialDemoProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [successMessage, setSuccessMessage] = useState('');
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (successTimer.current !== null) {
        clearTimeout(successTimer.current);
      }
    },
    [],
  );

  const updateDraft = (field: ProfileField, value: string) => {
    setDraft((currentDraft) => ({ ...currentDraft, [field]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
  };

  const startEditing = () => {
    setDraft(profile);
    setErrors({});
    setSuccessMessage('');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraft(profile);
    setErrors({});
    setIsEditing(false);
  };

  const saveDemoProfile = () => {
    const nextErrors: ProfileErrors = {};
    if (!draft.fullName.trim()) {
      nextErrors.fullName = 'Enter a name for this demo profile.';
    }
    if (!draft.email.trim()) {
      nextErrors.email = 'Enter an email for this demo profile.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      nextErrors.email = 'Enter a valid email format.';
    }
    if (!draft.phone.trim()) {
      nextErrors.phone = 'Enter a phone placeholder for this demo profile.';
    }
    if (!draft.location.trim()) {
      nextErrors.location = 'Enter a location for this demo profile.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const updatedProfile = {
      fullName: draft.fullName.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      location: draft.location.trim(),
    };
    setProfile(updatedProfile);
    setDraft(updatedProfile);
    setIsEditing(false);
    setSuccessMessage(
      'Demo profile updated for this preview only. Changes are not stored.',
    );

    if (successTimer.current !== null) {
      clearTimeout(successTimer.current);
    }
    successTimer.current = setTimeout(() => {
      setSuccessMessage('');
      successTimer.current = null;
    }, 4000);
  };

  const showHelpDemoMessage = () => {
    const message =
      'Help and support are not connected in this demo. No message was sent.';

    if (Platform.OS === 'web') {
      window.alert(`Help & Support\n\n${message}`);
      return;
    }

    Alert.alert('Help & Support', message);
  };

  const confirmSignOut = () => {
    const message =
      'No real account session exists. Return to the Welcome screen?';

    if (Platform.OS === 'web') {
      if (window.confirm(`Sign Out\n\n${message}`)) {
        onSignOut();
      }
      return;
    }

    Alert.alert('Sign Out', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: onSignOut },
    ]);
  };

  const inputField = (
    field: ProfileField,
    label: string,
    placeholder: string,
    helper?: string,
  ) => (
    <View style={styles.inputField}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize={field === 'email' ? 'none' : 'words'}
        autoCorrect={field !== 'email'}
        keyboardType={
          field === 'email'
            ? 'email-address'
            : field === 'phone'
              ? 'phone-pad'
              : 'default'
        }
        onChangeText={(value) => updateDraft(field, value)}
        placeholder={placeholder}
        placeholderTextColor={colors.slate400}
        value={draft[field]}
        style={styles.input}
      />
      {helper && <Text style={styles.helperText}>{helper}</Text>}
      {errors[field] && (
        <Text accessibilityLiveRegion="polite" style={styles.errorText}>
          {errors[field]}
        </Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.backText}>← Home</Text>
            </Pressable>
            <Text style={styles.brand}>Fix-Mate</Text>
          </View>

          <Text style={styles.eyebrow}>ACCOUNT · DEMO</Text>
          <Text style={styles.title}>My Profile</Text>

          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerTitle}>
              Fictional demonstration profile
            </Text>
            <Text style={styles.disclaimerText}>
              All profile details shown here are sample data. No real account
              session exists, and edits are not saved.
            </Text>
          </View>

          {successMessage !== '' && (
            <View
              accessibilityLiveRegion="polite"
              style={styles.successBanner}
            >
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          )}

          <ProfileSection title="Personal Information">
            <View style={styles.profileCard}>
              <View style={styles.identityRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {getInitials(isEditing ? draft.fullName : profile.fullName)}
                  </Text>
                </View>
                <View style={styles.identityCopy}>
                  <Text style={styles.fullName}>
                    {isEditing ? draft.fullName || 'Demo user' : profile.fullName}
                  </Text>
                  <Text style={styles.role}>Customer · Demo account</Text>
                </View>
                {!isEditing && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={startEditing}
                    style={({ pressed }) => [
                      styles.editButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.editButtonText}>Edit</Text>
                  </Pressable>
                )}
              </View>

              {isEditing ? (
                <>
                  {inputField('fullName', 'Full name', 'Demo user')}
                  {inputField(
                    'email',
                    'Email address',
                    'demo.customer@example.test',
                    'Use fictional data only.',
                  )}
                  {inputField(
                    'phone',
                    'Phone number',
                    '+251 9XX XXX XXX',
                    'Placeholder only; do not enter a real number.',
                  )}
                  {inputField(
                    'location',
                    'Location',
                    'Dilla, Ethiopia',
                    'A general demo location only.',
                  )}
                  <View style={styles.editActions}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={cancelEditing}
                      style={({ pressed }) => [
                        styles.cancelButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={saveDemoProfile}
                      style={({ pressed }) => [
                        styles.saveButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.saveButtonText}>Save demo edits</Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <View style={styles.informationList}>
                  <InformationRow label="Email" value={profile.email} />
                  <InformationRow label="Phone" value={profile.phone} />
                  <InformationRow label="Location" value={profile.location} />
                  <InformationRow label="Account role" value="Customer" />
                  <InformationRow label="Account status" value="Demo account" />
                </View>
              )}
            </View>
          </ProfileSection>

          <ProfileSection title="Shortcuts">
            <View style={styles.shortcutCard}>
              <ShortcutRow
                icon="▤"
                title="My Service Requests"
                description="View fictional request samples and statuses."
                onPress={onOpenRequests}
              />
              <View style={styles.shortcutDivider} />
              <ShortcutRow
                icon="♧"
                title="Notifications"
                description="Open the notification demo."
                onPress={onOpenNotifications}
              />
            </View>
          </ProfileSection>

          <ProfileSection title="Account Settings">
            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>Demo preferences</Text>
              <Text style={styles.infoCardText}>
                Account security and preferences are not connected. Profile
                edits reset when you leave this screen.
              </Text>
            </View>
          </ProfileSection>

          <ProfileSection title="Help and Support">
            <ShortcutRow
              icon="?"
              title="Contact demo support"
              description="No support message will be sent."
              onPress={showHelpDemoMessage}
            />
          </ProfileSection>

          <ProfileSection title="About FixMate">
            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>FixMate · Home repair demo</Text>
              <Text style={styles.infoCardText}>
                Explore repair information and fictional local service
                examples. This frontend preview is not connected to accounts,
                technicians or service bookings.
              </Text>
            </View>
          </ProfileSection>

          <Pressable
            accessibilityRole="button"
            onPress={confirmSignOut}
            style={({ pressed }) => [
              styles.signOutButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>
          <Text style={styles.footer}>
            There is no authenticated account session to end.
          </Text>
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
  redBackground: '#FEF2F2',
  redText: '#B42318',
  greenText: '#08785F',
} as const;

const baseStyles = StyleSheet.create({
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
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  container: {
    maxWidth: 720,
    paddingTop: 16,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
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
  brand: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
  eyebrow: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: colors.navy,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 5,
  },
  disclaimer: {
    backgroundColor: colors.paleLavender,
    borderRadius: 14,
    marginTop: 16,
    padding: 14,
  },
  disclaimerTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  disclaimerText: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  successBanner: {
    backgroundColor: colors.paleTeal,
    borderColor: '#B8E1D6',
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 13,
    padding: 12,
  },
  successText: {
    color: colors.greenText,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  section: {
    marginTop: 22,
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 10,
  },
  profileCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
  },
  identityRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 13,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.paleTeal,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    marginRight: 12,
    width: 56,
  },
  avatarText: {
    color: colors.teal,
    fontSize: 17,
    fontWeight: '800',
  },
  identityCopy: {
    flex: 1,
  },
  fullName: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
  role: {
    color: colors.slate500,
    fontSize: 11,
    marginTop: 4,
  },
  editButton: {
    backgroundColor: colors.paleLavender,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  editButtonText: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '700',
  },
  informationList: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
  },
  informationRow: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  informationLabel: {
    color: colors.slate500,
    fontSize: 11,
    fontWeight: '600',
  },
  informationValue: {
    color: colors.navy,
    fontSize: 13,
    marginTop: 4,
  },
  inputField: {
    marginTop: 12,
  },
  inputLabel: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.navy,
    fontSize: 13,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  helperText: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },
  errorText: {
    color: colors.redText,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 5,
  },
  editActions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 17,
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: colors.slate100,
    borderRadius: 10,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
  },
  cancelButtonText: {
    color: colors.slate600,
    fontSize: 12,
    fontWeight: '700',
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 10,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 8,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  shortcutCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 15,
    borderWidth: 1,
    overflow: 'hidden',
  },
  shortcutRow: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 74,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  shortcutIcon: {
    alignItems: 'center',
    backgroundColor: colors.paleLavender,
    borderRadius: 11,
    height: 40,
    justifyContent: 'center',
    marginRight: 11,
    width: 40,
  },
  shortcutIconText: {
    color: colors.navy,
    fontSize: 19,
    fontWeight: '700',
  },
  shortcutCopy: {
    flex: 1,
  },
  shortcutTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '700',
  },
  shortcutDescription: {
    color: colors.slate500,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  chevron: {
    color: colors.slate400,
    fontSize: 25,
    marginLeft: 8,
  },
  shortcutDivider: {
    backgroundColor: colors.border,
    height: 1,
    marginLeft: 64,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  infoCardTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  infoCardText: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  signOutButton: {
    alignItems: 'center',
    backgroundColor: colors.redBackground,
    borderColor: '#FECACA',
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    marginTop: 27,
    minHeight: 48,
  },
  signOutText: {
    color: colors.redText,
    fontSize: 13,
    fontWeight: '800',
  },
  footer: {
    color: colors.slate500,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 9,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
