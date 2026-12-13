import { useThemedStyles } from '../theme/ThemeContext';
import type { ReactNode } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { repairGuides } from '../data/repairGuides';

type RepairGuideDetailsScreenProps = {
  guideId: string;
  onBack: () => void;
};

function GuideSection({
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

function BulletList({ items }: { items: string[] }) {
  const styles = useThemedStyles(baseStyles);
  return (
    <View style={styles.bulletList}>
      {items.map((item) => (
        <View key={item} style={styles.bulletRow}>
          <View style={styles.bullet} />
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

export default function RepairGuideDetailsScreen({
  guideId,
  onBack,
}: RepairGuideDetailsScreenProps) {
  const styles = useThemedStyles(baseStyles);
  const guide = repairGuides.find((item) => item.id === guideId);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Pressable
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.backText}>← Repair categories</Text>
          </Pressable>

          {guide ? (
            <>
              <View style={styles.guideHeader}>
                <View style={styles.guideIconWrap}>
                  <Text style={styles.guideIcon}>{guide.categoryIcon}</Text>
                </View>
                <View style={styles.guideHeading}>
                  <Text style={styles.categoryLabel}>{guide.category}</Text>
                  <Text style={styles.guideTitle}>{guide.title}</Text>
                  <Text style={styles.guideSummary}>{guide.summary}</Text>
                </View>
              </View>

              <View style={styles.demoNotice}>
                <Text style={styles.demoNoticeIcon}>ⓘ</Text>
                <Text style={styles.demoNoticeText}>
                  General information only. This demo does not diagnose a
                  problem or create a service request.
                </Text>
              </View>

              <GuideSection title="Problem description">
                <Text style={styles.bodyText}>{guide.problemDescription}</Text>
              </GuideSection>

              <GuideSection title="Common symptoms">
                <BulletList items={guide.symptoms} />
              </GuideSection>

              <GuideSection title="Possible causes">
                <Text style={styles.sectionHint}>
                  These are general possibilities, not a diagnosis.
                </Text>
                <BulletList items={guide.possibleCauses} />
              </GuideSection>

              <GuideSection title="Safe initial actions">
                <Text style={styles.sectionHint}>
                  Only consider these low-risk observations. Do not open or
                  dismantle equipment.
                </Text>
                <BulletList items={guide.safeInitialActions} />
              </GuideSection>

              <View style={styles.warningCard}>
                <View style={styles.warningHeading}>
                  <Text style={styles.warningIcon}>!</Text>
                  <Text style={styles.warningTitle}>Safety warning</Text>
                </View>
                <Text style={styles.warningText}>{guide.hazardWarning}</Text>
              </View>

              <GuideSection title="When to contact a professional">
                <BulletList items={guide.whenToContactProfessional} />
              </GuideSection>

              <GuideSection title="Related services">
                <Text style={styles.sectionHint}>
                  Example service types only; no booking is available in this
                  demo.
                </Text>
                <View style={styles.serviceList}>
                  {guide.relatedServices.map((service) => (
                    <View key={service} style={styles.serviceCard}>
                      <Text style={styles.serviceIcon}>🛠️</Text>
                      <Text style={styles.serviceText}>{service}</Text>
                      <Text style={styles.demoBadge}>DEMO</Text>
                    </View>
                  ))}
                </View>
              </GuideSection>
            </>
          ) : (
            <View style={styles.notFoundCard}>
              <Text style={styles.notFoundTitle}>Guide not found</Text>
              <Text style={styles.bodyText}>
                This demo guide is unavailable. Return to the categories and
                choose another guide.
              </Text>
            </View>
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
  warningBackground: '#FFF7ED',
  warningBorder: '#FED7AA',
  warningText: '#9A3412',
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
    paddingBottom: 36,
    paddingHorizontal: 20,
  },
  container: {
    maxWidth: 760,
    paddingTop: 16,
    width: '100%',
  },
  backButton: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    marginBottom: 20,
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  backText: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  guideHeader: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 20,
    flexDirection: 'row',
    padding: 20,
  },
  guideIconWrap: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    height: 56,
    justifyContent: 'center',
    marginRight: 14,
    width: 56,
  },
  guideIcon: {
    fontSize: 30,
  },
  guideHeading: {
    flex: 1,
  },
  categoryLabel: {
    color: '#A7F3D0',
    fontSize: 12,
    fontWeight: '700',
  },
  guideTitle: {
    color: colors.white,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 5,
  },
  guideSummary: {
    color: '#E2E8F0',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },
  demoNotice: {
    alignItems: 'flex-start',
    backgroundColor: colors.paleLavender,
    borderRadius: 12,
    flexDirection: 'row',
    marginTop: 16,
    padding: 14,
  },
  demoNoticeIcon: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '700',
    marginRight: 9,
  },
  demoNoticeText: {
    color: colors.navy,
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  section: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    padding: 16,
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
  },
  sectionHint: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  bodyText: {
    color: colors.slate600,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  bulletList: {
    marginTop: 8,
  },
  bulletRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginTop: 8,
  },
  bullet: {
    backgroundColor: colors.teal,
    borderRadius: 3,
    height: 6,
    marginRight: 10,
    marginTop: 7,
    width: 6,
  },
  bulletText: {
    color: colors.slate600,
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
  },
  warningCard: {
    backgroundColor: colors.warningBackground,
    borderColor: colors.warningBorder,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    padding: 16,
  },
  warningHeading: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  warningIcon: {
    alignItems: 'center',
    borderColor: colors.warningText,
    borderRadius: 10,
    borderWidth: 1.5,
    color: colors.warningText,
    fontSize: 13,
    fontWeight: '800',
    height: 20,
    lineHeight: 17,
    marginRight: 9,
    textAlign: 'center',
    width: 20,
  },
  warningTitle: {
    color: colors.warningText,
    fontSize: 16,
    fontWeight: '800',
  },
  warningText: {
    color: colors.warningText,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },
  serviceList: {
    gap: 8,
    marginTop: 12,
  },
  serviceCard: {
    alignItems: 'center',
    backgroundColor: colors.paleTeal,
    borderRadius: 10,
    flexDirection: 'row',
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  serviceIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  serviceText: {
    color: colors.navy,
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  demoBadge: {
    color: colors.teal,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  notFoundCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
  },
  notFoundTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.78,
  },
});
