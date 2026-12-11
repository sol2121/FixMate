import type { ReactNode } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { DemoCustomerRating } from '../data/demoRatings';
import type { DemoTechnician } from '../data/demoTechnicians';

type TechnicianProfileScreenProps = {
  technicians: DemoTechnician[];
  technicianId: string | null;
  customerRatings: DemoCustomerRating[];
  onBack: () => void;
  onRequestService: () => void;
};

function ProfileSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function TechnicianProfileScreen({
  technicians,
  technicianId,
  customerRatings,
  onBack,
  onRequestService,
}: TechnicianProfileScreenProps) {
  const technician = technicians.find(
    ({ id, approvalStatus }) =>
      id === technicianId && approvalStatus === 'Approved',
  );
  const sessionRatings = customerRatings.filter(
    ({ technicianId: ratingTechnicianId }) =>
      ratingTechnicianId === technician?.id,
  );

  const showContactDemoMessage = () => {
    const message =
      'Contact is not connected in this demo. No call or message was started.';

    if (Platform.OS === 'web') {
      window.alert(`Contact demo\n\n${message}`);
      return;
    }

    Alert.alert('Contact demo', message);
  };

  const availabilityStyle =
    technician?.availability === 'Available today'
      ? styles.availableBadge
      : technician?.availability === 'Busy today'
        ? styles.busyBadge
        : styles.unavailableBadge;
  const availabilityTextStyle =
    technician?.availability === 'Available today'
      ? styles.availableText
      : technician?.availability === 'Busy today'
        ? styles.busyText
        : styles.unavailableText;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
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
              <Text style={styles.backText}>← Technicians</Text>
            </Pressable>
            <Text style={styles.brand}>Fix-Mate</Text>
          </View>

          {!technician ? (
            <View style={styles.missingState}>
              <Text style={styles.missingTitle}>Profile unavailable</Text>
              <Text style={styles.missingMessage}>
                No matching demo technician was selected. Return to the
                technician list to choose a profile.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={onBack}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  Back to technicians
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Text style={styles.eyebrow}>FICTIONAL DEMO PROFILE</Text>

              <View style={styles.heroCard}>
                <View style={styles.heroTopRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{technician.initials}</Text>
                  </View>
                  <View style={styles.heroCopy}>
                    <Text style={styles.name}>{technician.fullName}</Text>
                    <Text style={styles.specialty}>{technician.specialty}</Text>
                  </View>
                </View>

                <View style={styles.ratingRow}>
                  <Text style={styles.rating}>
                    ★ {technician.rating.toFixed(1)}
                  </Text>
                  <Text style={styles.reviewCount}>
                    {technician.reviewCount} demo reviews
                  </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.profileMeta}>
                  <Text style={styles.metaItem}>
                    {technician.completedJobs} demo completed jobs
                  </Text>
                  <Text style={styles.location}>{technician.location}</Text>
                </View>
                <View style={styles.cardBottomRow}>
                  <View
                    style={[styles.availabilityBadge, availabilityStyle]}
                  >
                    <Text
                      style={[styles.availabilityText, availabilityTextStyle]}
                    >
                      {technician.availability} · demo
                    </Text>
                  </View>
                  <Text style={styles.experience}>
                    {technician.experienceYears} years’ experience · demo
                  </Text>
                </View>
              </View>

              <View style={styles.disclaimer}>
                <Text style={styles.disclaimerTitle}>
                  All profile details are fictional
                </Text>
                <Text style={styles.disclaimerText}>
                  Names, ratings, reviews, job activity, experience and
                  availability are sample content only. This person is not a
                  real or verified technician.
                </Text>
              </View>

              <ProfileSection title="About">
                <Text style={styles.bodyText}>{technician.description}</Text>
              </ProfileSection>

              <ProfileSection title="Skills">
                <View style={styles.chipList}>
                  {technician.skills.map((skill) => (
                    <View key={skill} style={styles.skillChip}>
                      <Text style={styles.skillText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              </ProfileSection>

              <ProfileSection title="Services offered · demo">
                {technician.services.map((service) => (
                  <View key={service} style={styles.serviceRow}>
                    <Text style={styles.serviceBullet}>✓</Text>
                    <Text style={styles.serviceText}>{service}</Text>
                  </View>
                ))}
              </ProfileSection>

              <ProfileSection title="Experience">
                <View style={styles.experienceCard}>
                  <Text style={styles.experienceNumber}>
                    {technician.experienceYears} years
                  </Text>
                  <Text style={styles.bodyText}>
                    Fictional experience estimate for this sample profile.
                  </Text>
                  <Text style={styles.experienceActivity}>
                    {technician.completedJobs} fictional completed jobs
                  </Text>
                </View>
              </ProfileSection>

              <ProfileSection title="Customer reviews">
                <Text style={styles.sectionSubtitle}>
                  Fictional demo reviews · {technician.reviews.length} of{' '}
                  {technician.reviewCount} shown
                </Text>
                <View style={styles.reviewList}>
                  {technician.reviews.map((review, index) => (
                    <View
                      key={`${review.reviewer}-${index}`}
                      style={styles.reviewCard}
                    >
                      <View style={styles.reviewHeader}>
                        <Text style={styles.reviewerName}>
                          {review.reviewer} · demo customer
                        </Text>
                        <Text style={styles.reviewRating}>
                          ★ {review.rating.toFixed(1)}
                        </Text>
                      </View>
                      <Text style={styles.reviewComment}>{review.comment}</Text>
                    </View>
                  ))}
                </View>
              </ProfileSection>

              {sessionRatings.length > 0 && (
                <ProfileSection title="Ratings submitted this session">
                  <Text style={styles.sectionSubtitle}>
                    Customer demo ratings linked to completed service requests.
                  </Text>
                  <View style={styles.reviewList}>
                    {sessionRatings.map((rating) => (
                      <View key={rating.id} style={styles.reviewCard}>
                        <View style={styles.reviewHeader}>
                          <Text style={styles.reviewerName}>
                            Customer · session demo
                          </Text>
                          <Text style={styles.reviewRating}>
                            ★ {rating.rating} / 5
                          </Text>
                        </View>
                        <Text style={styles.reviewComment}>
                          Service request {rating.requestId}
                        </Text>
                        {rating.feedback !== '' && (
                          <Text style={styles.reviewComment}>
                            {rating.feedback}
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                </ProfileSection>
              )}

              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={showContactDemoMessage}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.secondaryButtonText}>Contact</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={onRequestService}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.primaryButtonText}>
                    Request Service
                  </Text>
                </Pressable>
              </View>
              <Text style={styles.footer}>
                Contact and service requests are not connected in this demo.
              </Text>
            </>
          )}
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
  greenBackground: '#E8F6F2',
  greenText: '#08785F',
  amberBackground: '#FFF7ED',
  amberText: '#9A5B13',
  mutedBackground: '#F1F5F9',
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
    marginBottom: 24,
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
    marginBottom: 10,
  },
  heroCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    padding: 17,
  },
  heroTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.paleLavender,
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    marginRight: 14,
    width: 64,
  },
  avatarText: {
    color: colors.navy,
    fontSize: 19,
    fontWeight: '800',
  },
  heroCopy: {
    flex: 1,
  },
  name: {
    color: colors.navy,
    fontSize: 22,
    fontWeight: '800',
  },
  specialty: {
    color: colors.teal,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 5,
  },
  ratingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 16,
  },
  rating: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '800',
    marginRight: 10,
  },
  reviewCount: {
    color: colors.slate500,
    fontSize: 12,
  },
  divider: {
    backgroundColor: colors.border,
    height: 1,
    marginVertical: 14,
  },
  profileMeta: {
    gap: 7,
  },
  metaItem: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '700',
  },
  location: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 18,
  },
  cardBottomRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  availabilityBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  availableBadge: {
    backgroundColor: colors.greenBackground,
  },
  busyBadge: {
    backgroundColor: colors.amberBackground,
  },
  unavailableBadge: {
    backgroundColor: colors.mutedBackground,
  },
  availabilityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  availableText: {
    color: colors.greenText,
  },
  busyText: {
    color: colors.amberText,
  },
  unavailableText: {
    color: colors.slate500,
  },
  experience: {
    color: colors.slate500,
    fontSize: 11,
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
  section: {
    marginTop: 23,
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 10,
  },
  sectionSubtitle: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 10,
  },
  bodyText: {
    color: colors.slate600,
    fontSize: 13,
    lineHeight: 20,
  },
  chipList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    backgroundColor: colors.paleTeal,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  skillText: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '600',
  },
  serviceRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 9,
  },
  serviceBullet: {
    color: colors.teal,
    fontSize: 14,
    fontWeight: '800',
    marginRight: 9,
  },
  serviceText: {
    color: colors.slate600,
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  experienceCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  experienceNumber: {
    color: colors.teal,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 5,
  },
  experienceActivity: {
    color: colors.slate500,
    fontSize: 12,
    marginTop: 9,
  },
  reviewList: {
    gap: 10,
  },
  reviewCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  reviewHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  reviewerName: {
    color: colors.navy,
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
  },
  reviewRating: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  reviewComment: {
    color: colors.slate600,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 12,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 12,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.teal,
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 12,
  },
  secondaryButtonText: {
    color: colors.teal,
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    color: colors.slate500,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 12,
    textAlign: 'center',
  },
  missingState: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 22,
  },
  missingTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '800',
  },
  missingMessage: {
    color: colors.slate600,
    fontSize: 13,
    lineHeight: 20,
    marginVertical: 10,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
