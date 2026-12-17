import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { RepairGuide } from '../data/repairGuides';

type RepairGuideDetailsScreenProps = {
  guideId: string;
  guides: RepairGuide[];
  onBack: () => void;
  onProblemSolved: () => void;
  onFindTechnician: (category: string) => void;
};

type GuideLanguage = 'en' | 'am';

const interfaceCopy = {
  en: {
    back: '← Repair categories',
    language: 'Guide language',
    info: 'General information only. This guide does not diagnose a problem.',
    problem: 'About this repair',
    preparation: 'Tools and preparation',
    preparationHint: 'Gather only what is safe and relevant before starting.',
    steps: 'Step-by-step guide',
    progress: (step: number, total: number) => `Step ${step} of ${total}`,
    previous: 'Previous Step',
    next: 'Next Step',
    allStepsViewed: 'You have reached the last step.',
    video: 'Video tutorials',
    videoNotice:
      'These are YouTube searches, not reviewed or verified videos. Amharic results are shown first; English-language searches are offered as an alternative.',
    amharicDescription:
      'Search YouTube for Amharic tutorials related to this repair. Review results carefully and follow the safety limits in this guide.',
    amharicAction: 'Search Amharic videos on YouTube',
    englishAlternative: 'Alternative: English-language videos',
    englishDescription:
      'If a suitable Amharic tutorial is unavailable, search for English-language videos. These results have not been reviewed by Fix-Mate.',
    englishAction: 'Search English videos on YouTube',
    safety: 'Safety warning',
    professional: 'When to contact a professional',
    outcome: 'Problem solved?',
    outcomeDescription:
      'If the issue remains or you see a warning sign, stop and get help from a qualified professional.',
    yes: 'Yes, finish guide',
    no: 'No, find a technician →',
    notFound: 'This guide is unavailable. Return to the categories and choose another guide.',
    photoSource: 'Photo source and license',
  },
  am: {
    back: '← የጥገና ክፍሎች',
    language: 'የመመሪያ ቋንቋ',
    info: 'አጠቃላይ መረጃ ብቻ ነው። ይህ መመሪያ ችግርን አይመረምርም።',
    problem: 'ስለዚህ ጥገና',
    preparation: 'መሣሪያዎችና ዝግጅት',
    preparationHint: 'ከመጀመርዎ በፊት ደህንነቱ የተጠበቀውንና አስፈላጊውን ብቻ ያዘጋጁ።',
    steps: 'ደረጃ በደረጃ መመሪያ',
    progress: (step: number, total: number) => `ደረጃ ${step} ከ ${total}`,
    previous: 'ያለፈው ደረጃ',
    next: 'ቀጣይ ደረጃ',
    allStepsViewed: 'የመጨረሻው ደረጃ ላይ ደርሰዋል።',
    video: 'የቪዲዮ መመሪያዎች',
    videoNotice:
      'እነዚህ የYouTube ፍለጋዎች ናቸው፤ ቪዲዮዎቹ በFix-Mate አልተገመገሙም ወይም አልተረጋገጡም። በመጀመሪያ የአማርኛ ውጤቶች ይታያሉ፤ እንግሊዝኛ እንደ አማራጭ ቀርቧል።',
    amharicDescription:
      'ከዚህ ጥገና ጋር የተያያዙ በአማርኛ የተዘጋጁ መመሪያዎችን በYouTube ይፈልጉ። ውጤቶቹን በጥንቃቄ ይመርምሩና በዚህ መመሪያ ያለውን የደህንነት ገደብ ይከተሉ።',
    amharicAction: 'በአማርኛ ቪዲዮዎችን በYouTube ይፈልጉ',
    englishAlternative: 'አማራጭ፦ በእንግሊዝኛ የተዘጋጁ ቪዲዮዎች',
    englishDescription:
      'ተስማሚ የአማርኛ መመሪያ ካልተገኘ፣ በእንግሊዝኛ የተዘጋጁ ቪዲዮዎችን ይፈልጉ። እነዚህ ውጤቶች በFix-Mate አልተገመገሙም።',
    englishAction: 'በእንግሊዝኛ ቪዲዮዎችን በYouTube ይፈልጉ',
    safety: 'የደህንነት ማስጠንቀቂያ',
    professional: 'ባለሙያ መቼ ማግኘት እንዳለብዎ',
    outcome: 'ችግሩ ተፈትቷል?',
    outcomeDescription:
      'ችግሩ ከቀጠለ ወይም የአደጋ ምልክት ካዩ፣ ያቁሙና ብቁ ባለሙያ ያግኙ።',
    yes: 'አዎ፣ መመሪያውን ጨርስ',
    no: 'አይ፣ ባለሙያ ፈልግ →',
    notFound: 'ይህ መመሪያ የለም። ወደ የጥገና ክፍሎች ተመለሱና ሌላ መመሪያ ይምረጡ።',
    photoSource: 'የፎቶው ምንጭና ፈቃድ',
  },
} as const;

function GuideSection({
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

function BulletList({ items }: { items: string[] }) {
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

function VideoCard({
  action,
  description,
  imageAlt,
  imageUri,
  onPress,
  title,
}: {
  action: string;
  description: string;
  imageAlt: string;
  imageUri: string;
  onPress: () => void;
  title: string;
}) {
  return (
    <View style={styles.videoCard}>
      {imageUri !== '' && (
        <View style={styles.videoThumbnail}>
      <Image
        accessibilityLabel={imageAlt}
        source={{ uri: imageUri }}
        style={styles.videoThumbnailImage}
        resizeMode="cover"
      />
      <View style={styles.videoPlayBadge}>
        <Text style={styles.videoPlayIcon}>▶</Text>
      </View>
        </View>
      )}
      <View style={styles.videoCopy}>
        <Text style={styles.videoTitle}>{title}</Text>
        <Text style={styles.videoDescription}>{description}</Text>
        <Pressable
          accessibilityRole="link"
          onPress={onPress}
          style={({ pressed }) => [
            styles.videoAction,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.videoActionText}>{action}</Text>
          <Text style={styles.videoActionArrow}>↗</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function RepairGuideDetailsScreen({
  guideId,
  guides,
  onBack,
  onProblemSolved,
  onFindTechnician,
}: RepairGuideDetailsScreenProps) {
  const [language, setLanguage] = useState<GuideLanguage>('en');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const guide = guides.find((item) => item.id === guideId);
  const copy = interfaceCopy[language];
  const localized = guide
    ? language === 'am'
      ? guide.amharic
      : guide
    : undefined;
  const activeStepIndex = Math.min(
    currentStepIndex,
    Math.max(0, (localized?.steps.length ?? 1) - 1),
  );
  const currentStep = localized?.steps[activeStepIndex];

  const openExternalLink = async (url: string, errorTitle: string) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert(
        errorTitle,
        error instanceof Error ? error.message : 'Please try again later.',
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.backText}>{copy.back}</Text>
            </Pressable>
            <View
              accessibilityLabel={copy.language}
              style={styles.languageToggle}
            >
              {(['en', 'am'] as const).map((option) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    option === 'en' ? 'English' : 'አማርኛ'
                  }
                  accessibilityState={{ selected: language === option }}
                  key={option}
                  onPress={() => setLanguage(option)}
                  style={[
                    styles.languageButton,
                    language === option && styles.languageButtonSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.languageButtonText,
                      language === option && styles.languageButtonTextSelected,
                    ]}
                  >
                    {option === 'en' ? 'EN' : 'አማ'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {guide && localized && currentStep ? (
            <>
              <View style={styles.guideHeader}>
                <View style={styles.guideIconWrap}>
                  <Text style={styles.guideIcon}>{guide.categoryIcon}</Text>
                </View>
                <View style={styles.guideHeading}>
                  <Text style={styles.categoryLabel}>
                    {localized.category}
                  </Text>
                  <Text style={styles.guideTitle}>{localized.title}</Text>
                  <Text style={styles.guideSummary}>{localized.summary}</Text>
                </View>
              </View>

              {guide.heroPhotoUri !== '' && (
                <Image
                  accessibilityLabel={guide.heroPhotoAltText}
                  source={{ uri: guide.heroPhotoUri }}
                  style={styles.heroPhoto}
                />
              )}
              {guide.photoCredit !== '' && (
                guide.photoSourceUrl !== '' ? (
                  <Pressable
                    accessibilityRole="link"
                    onPress={() =>
                      void openExternalLink(
                        guide.photoSourceUrl,
                        'Unable to open photo source',
                      )
                    }
                    style={({ pressed }) => [
                      styles.photoCreditButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.photoCredit}>
                      {copy.photoSource}: {guide.photoCredit}
                    </Text>
                  </Pressable>
                ) : (
                  <Text style={styles.photoCredit}>
                    {copy.photoSource}: {guide.photoCredit}
                  </Text>
                )
              )}

              <View style={styles.demoNotice}>
                <Text style={styles.demoNoticeIcon}>ⓘ</Text>
                <Text style={styles.demoNoticeText}>
                  {copy.info}
                </Text>
              </View>

              <GuideSection title={copy.problem}>
                <Text style={styles.bodyText}>
                  {localized.problemDescription}
                </Text>
              </GuideSection>

              <GuideSection title={copy.preparation}>
                <Text style={styles.sectionHint}>{copy.preparationHint}</Text>
                <BulletList items={localized.toolsPreparation} />
              </GuideSection>

              <View style={styles.warningCard}>
                <View style={styles.warningHeading}>
                  <Text style={styles.warningIcon}>!</Text>
                  <Text style={styles.warningTitle}>{copy.safety}</Text>
                </View>
                <Text style={styles.warningText}>
                  {localized.hazardWarning}
                </Text>
              </View>

              <GuideSection title={copy.steps}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressText}>
                    {copy.progress(
                      activeStepIndex + 1,
                      localized.steps.length,
                    )}
                  </Text>
                  <Text style={styles.progressPercent}>
                    {Math.round(
                      ((activeStepIndex + 1) / localized.steps.length) * 100,
                    )}
                    %
                  </Text>
                </View>
                <View
                  accessibilityLabel={copy.progress(
                    activeStepIndex + 1,
                    localized.steps.length,
                  )}
                  accessibilityRole="progressbar"
                  accessibilityValue={{
                    min: 0,
                    max: localized.steps.length,
                    now: activeStepIndex + 1,
                  }}
                  style={styles.progressTrack}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${((activeStepIndex + 1) / localized.steps.length) * 100}%`,
                      },
                    ]}
                  />
                </View>
                <View style={styles.stepCard}>
                  <View style={styles.stepHeading}>
                    <Text style={styles.stepNumber}>
                      {activeStepIndex + 1}
                    </Text>
                    <Text style={styles.stepTitle}>
                      {currentStep.title}
                    </Text>
                  </View>
                  {guide.heroPhotoUri !== '' && (
                    <Image
                      accessibilityLabel={guide.heroPhotoAltText}
                      source={{ uri: guide.heroPhotoUri }}
                      style={styles.stepPhoto}
                      resizeMode="cover"
                    />
                  )}
                  <Text style={styles.stepInstruction}>
                    {currentStep.instruction}
                  </Text>
                </View>
                <View style={styles.stepNavigation}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: activeStepIndex === 0 }}
                    disabled={activeStepIndex === 0}
                    onPress={() =>
                      setCurrentStepIndex((step) => Math.max(0, step - 1))
                    }
                    style={({ pressed }) => [
                      styles.stepNavigationButton,
                      styles.previousButton,
                      activeStepIndex === 0 && styles.stepNavigationDisabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.previousButtonText,
                        activeStepIndex === 0 &&
                          styles.stepNavigationDisabledText,
                      ]}
                    >
                      ← {copy.previous}
                    </Text>
                  </Pressable>
                  {activeStepIndex < localized.steps.length - 1 ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() =>
                        setCurrentStepIndex((step) =>
                          Math.min(localized.steps.length - 1, step + 1),
                        )
                      }
                      style={({ pressed }) => [
                        styles.stepNavigationButton,
                        styles.nextButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.nextButtonText}>
                        {copy.next} →
                      </Text>
                    </Pressable>
                  ) : (
                    <Text style={styles.lastStepText}>
                      {copy.allStepsViewed}
                    </Text>
                  )}
                </View>
              </GuideSection>

              <GuideSection title={copy.video}>
                <Text style={styles.sectionHint}>{copy.videoNotice}</Text>
                {localized.amharicVideoSearchUrl !== '' && (
                  <VideoCard
                  action={copy.amharicAction}
                  description={
                    language === 'am'
                      ? localized.videoDescription
                      : copy.amharicDescription
                  }
                  imageAlt={guide.heroPhotoAltText}
                  imageUri={guide.heroPhotoUri}
                  onPress={() =>
                    void openExternalLink(
                      localized.amharicVideoSearchUrl,
                      language === 'am'
                        ? 'የቪዲዮ ፍለጋን መክፈት አልተቻለም'
                        : 'Unable to open video search',
                    )
                  }
                  title={
                    (language === 'am'
                      ? localized.videoTitle
                      : guide.amharic.videoTitle) || copy.amharicAction
                  }
                />
                )}
                {localized.amharicVideoSearchUrl !== '' &&
                  localized.englishVideoSearchUrl !== '' && (
                    <Text style={styles.alternativeLabel}>
                      {copy.englishAlternative}
                    </Text>
                  )}
                {localized.englishVideoSearchUrl !== '' && (
                  <VideoCard
                  action={copy.englishAction}
                  description={copy.englishDescription}
                  imageAlt={guide.heroPhotoAltText}
                  imageUri={guide.heroPhotoUri}
                  onPress={() =>
                    void openExternalLink(
                      localized.englishVideoSearchUrl,
                      language === 'am'
                        ? 'የቪዲዮ ፍለጋን መክፈት አልተቻለም'
                        : 'Unable to open video search',
                    )
                  }
                  title={
                    (language === 'am'
                      ? `${copy.englishAlternative}: ${guide.videoTitle}`
                      : guide.videoTitle) || copy.englishAction
                  }
                />
                )}
                {localized.amharicVideoSearchUrl === '' &&
                  localized.englishVideoSearchUrl === '' && (
                    <Text style={styles.sectionHint}>
                      {language === 'am'
                        ? 'ለዚህ መመሪያ የቪዲዮ ማጣቀሻ አልተጨመረም።'
                        : 'No video references have been added to this guide.'}
                    </Text>
                  )}
              </GuideSection>

              <GuideSection title={copy.professional}>
                <BulletList items={localized.whenToContactProfessional} />
              </GuideSection>

              <View style={styles.outcomeCard}>
                <Text style={styles.outcomeTitle}>{copy.outcome}</Text>
                <Text style={styles.outcomeDescription}>
                  {copy.outcomeDescription}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={onProblemSolved}
                  style={({ pressed }) => [
                    styles.solvedButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.solvedButtonText}>{copy.yes}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onFindTechnician(guide.category)}
                  style={({ pressed }) => [
                    styles.technicianButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.technicianButtonText}>
                    {copy.no}
                  </Text>
                </Pressable>
              </View>
            </>
          ) : (
            <View style={styles.notFoundCard}>
              <Text style={styles.notFoundTitle}>
                {language === 'am' ? 'መመሪያው አልተገኘም' : 'Guide not found'}
              </Text>
              <Text style={styles.bodyText}>
                {copy.notFound}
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
    paddingBottom: 36,
    paddingHorizontal: 20,
  },
  container: {
    maxWidth: 760,
    paddingTop: 16,
    width: '100%',
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  backButton: {
    alignSelf: 'flex-start',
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
    backgroundColor: colors.paleLavender,
    borderRadius: 11,
    flexDirection: 'row',
    padding: 3,
  },
  languageButton: {
    alignItems: 'center',
    borderRadius: 8,
    justifyContent: 'center',
    minWidth: 42,
    minHeight: 36,
    paddingHorizontal: 9,
  },
  languageButtonSelected: {
    backgroundColor: colors.navy,
  },
  languageButtonText: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '700',
  },
  languageButtonTextSelected: {
    color: colors.white,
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
  heroPhoto: {
    aspectRatio: 16 / 9,
    backgroundColor: colors.slate100,
    borderRadius: 16,
    marginTop: 14,
    width: '100%',
  },
  photoCreditButton: {
    alignSelf: 'flex-end',
    paddingVertical: 6,
  },
  photoCredit: {
    color: colors.slate500,
    fontSize: 10,
    textAlign: 'right',
    textDecorationLine: 'underline',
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
  stepCard: {
    backgroundColor: '#F8FAFC',
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    overflow: 'hidden',
  },
  stepHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  stepNumber: {
    alignItems: 'center',
    backgroundColor: colors.teal,
    borderRadius: 15,
    color: colors.white,
    fontSize: 13,
    fontWeight: '800',
    height: 30,
    lineHeight: 30,
    marginRight: 10,
    textAlign: 'center',
    width: 30,
  },
  stepTitle: {
    color: colors.navy,
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
  },
  stepPhoto: {
    aspectRatio: 16 / 9,
    backgroundColor: colors.slate100,
    marginTop: 12,
    width: '100%',
  },
  stepInstruction: {
    color: colors.slate600,
    fontSize: 13,
    lineHeight: 20,
    padding: 12,
  },
  progressHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  progressText: {
    color: colors.slate600,
    fontSize: 12,
    fontWeight: '700',
  },
  progressPercent: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '700',
  },
  progressTrack: {
    backgroundColor: colors.slate100,
    borderRadius: 999,
    height: 7,
    marginBottom: 14,
    marginTop: 8,
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    backgroundColor: colors.teal,
    borderRadius: 999,
    height: '100%',
  },
  stepNavigation: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    marginTop: 12,
  },
  stepNavigationButton: {
    alignItems: 'center',
    borderRadius: 11,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  previousButton: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
  },
  previousButtonText: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  nextButton: {
    backgroundColor: colors.navy,
  },
  nextButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  stepNavigationDisabled: {
    backgroundColor: colors.slate100,
    borderColor: colors.slate100,
  },
  stepNavigationDisabledText: {
    color: colors.slate400,
  },
  lastStepText: {
    color: colors.teal,
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  videoCard: {
    backgroundColor: '#F8FAFC',
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 12,
    overflow: 'hidden',
  },
  videoThumbnail: {
    aspectRatio: 16 / 9,
    backgroundColor: colors.slate100,
    justifyContent: 'center',
    overflow: 'hidden',
    width: '100%',
  },
  videoThumbnailImage: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  videoPlayBadge: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: 'rgba(16, 42, 67, 0.88)',
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  videoPlayIcon: {
    color: colors.white,
    fontSize: 21,
    marginLeft: 3,
  },
  videoCopy: {
    padding: 14,
  },
  videoTitle: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 22,
  },
  videoDescription: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
  videoAction: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.navy,
    borderRadius: 10,
    flexDirection: 'row',
    marginTop: 12,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  videoActionText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
  },
  videoActionArrow: {
    color: colors.white,
    fontSize: 16,
    marginLeft: 8,
  },
  alternativeLabel: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 16,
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
  outcomeCard: {
    backgroundColor: colors.paleTeal,
    borderColor: '#B8E1D6',
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    padding: 16,
  },
  outcomeTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '800',
  },
  outcomeDescription: {
    color: colors.slate600,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  solvedButton: {
    alignItems: 'center',
    backgroundColor: colors.teal,
    borderRadius: 11,
    justifyContent: 'center',
    marginTop: 14,
    minHeight: 46,
    paddingHorizontal: 14,
  },
  solvedButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  technicianButton: {
    alignItems: 'center',
    borderColor: colors.navy,
    borderRadius: 11,
    borderWidth: 1,
    justifyContent: 'center',
    marginTop: 9,
    minHeight: 46,
    paddingHorizontal: 14,
  },
  technicianButtonText: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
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
