import { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { repairCategories } from '../data/repairCategories';
import type {
  RepairGuide,
  RepairGuideApprovalStatus,
  RepairGuideStep,
} from '../data/repairGuides';
import { repairGuides } from '../data/repairGuides';

type GuideLanguage = 'en' | 'am';
type GuideDraft = Omit<RepairGuide, 'id'> & { id?: string };
type GuideTextKey =
  | 'title'
  | 'summary'
  | 'problemDescription'
  | 'videoTitle'
  | 'videoDescription'
  | 'hazardWarning';

type AdminRepairGuideManagementProps = {
  guides: RepairGuide[];
  onAddGuide: (guide: Omit<RepairGuide, 'id'>) => void;
  onUpdateGuide: (guide: RepairGuide) => void;
  onUpdateGuideApproval: (
    guideId: string,
    status: RepairGuideApprovalStatus,
  ) => void;
  onDeleteGuide: (guideId: string) => void;
};

const copy = {
  en: {
    sectionTitle: 'Repair Guide Management',
    sectionDescription:
      'Manage bilingual guides and their temporary review states.',
    bilingualRequired: 'Complete required guide content in English and Amharic.',
    ragHeading: 'RAG / demo limitation',
    ragEligibility: 'Eligible for future RAG retrieval only.',
    ragNotice:
      'Only Approved guides are eligible for future RAG retrieval. This demo has no RAG or backend connection; edits, approvals and deletions last for this app session only.',
    language: 'Guide language',
    english: 'English',
    amharic: 'አማርኛ',
    search: 'Search title, category or description',
    all: 'All',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    add: 'Add repair guide',
    empty: 'No guides match this search or status.',
    createTitle: 'Add repair guide',
    editTitle: 'Edit repair guide',
    category: 'Repair category',
    title: 'Guide title',
    summary: 'Short description',
    problem: 'Problem description',
    preparation: 'Preparation (one item per line)',
    steps: 'Numbered steps',
    stepTitle: 'Step title',
    instruction: 'Instruction',
    addStep: 'Add step',
    removeStep: 'Remove step',
    safety: 'Safety warning',
    professional: 'When to contact a professional (one item per line)',
    image: 'Image reference (optional)',
    imageUrl: 'Hero image URL (HTTPS)',
    imageAlt: 'Image description for accessibility',
    imageCredit: 'Image credit',
    imageSource: 'Image source URL (HTTPS)',
    video: 'Video references (optional)',
    videoTitle: 'Video reference title',
    videoDescription: 'Video reference description',
    englishVideo: 'English YouTube search/reference URL (HTTPS)',
    amharicVideo: 'Amharic YouTube search/reference URL (HTTPS)',
    videoNotice:
      'External video references and search results are unreviewed and are not verified by Fix-Mate.',
    save: 'Save as Pending',
    cancel: 'Cancel',
    edit: 'Edit',
    viewDetails: 'View details',
    hideDetails: 'Hide details',
    delete: 'Delete',
    approve: 'Approve',
    reject: 'Reject',
    confirmDelete: 'Delete this guide from this app session?',
    confirm: 'Confirm delete',
    photo: 'Image',
    videoRefs: 'Video references (unverified)',
    noVideo: 'No video reference added.',
    editedPending:
      'Saved as Pending. Edited content must be approved again before future RAG eligibility.',
    addedPending:
      'Guide added as Pending. It is not available in customer guide browsing or future RAG retrieval until approved.',
    deleteDone: 'Guide deleted from this app session.',
    approvalDone: 'Guide approved for customer browsing and future RAG eligibility.',
    rejectionDone: 'Guide rejected and removed from customer browsing.',
    validation:
      'Complete the English and Amharic titles, descriptions, safety warnings, contact guidance, and every numbered step. Optional URLs must use HTTPS.',
  },
  am: {
    sectionTitle: 'የጥገና መመሪያዎች አስተዳደር',
    sectionDescription: 'በሁለቱም ቋንቋዎች ያሉ መመሪያዎችንና የግምገማ ሁኔታቸውን ያስተዳድሩ።',
    bilingualRequired: 'የሚያስፈልገውን ይዘት በእንግሊዝኛና በአማርኛ ያሟሉ።',
    ragHeading: 'RAG / የማሳያ ገደብ',
    ragEligibility: 'ለወደፊት RAG ማግኛ ብቁ ብቻ።',
    ragNotice:
      'የተፈቀዱ (Approved) መመሪያዎች ብቻ ለወደፊት RAG ብቁ ናቸው። ይህ ማሳያ RAG ወይም የጀርባ አገልግሎት የለውም፤ ለውጦችና የማጽደቅ ሁኔታዎች በዚህ የመተግበሪያ ክፍለ ጊዜ ብቻ ይቆያሉ።',
    language: 'የመመሪያ ቋንቋ',
    english: 'English',
    amharic: 'አማርኛ',
    search: 'በርዕስ፣ በክፍል ወይም በመግለጫ ይፈልጉ',
    all: 'ሁሉም',
    pending: 'በመጠባበቅ ላይ',
    approved: 'የጸደቀ',
    rejected: 'ውድቅ የተደረገ',
    add: 'የጥገና መመሪያ ጨምር',
    empty: 'ከዚህ ፍለጋ ወይም ሁኔታ ጋር የሚዛመድ መመሪያ የለም።',
    createTitle: 'የጥገና መመሪያ ጨምር',
    editTitle: 'የጥገና መመሪያ አርትዕ',
    category: 'የጥገና ክፍል',
    title: 'የመመሪያ ርዕስ',
    summary: 'አጭር መግለጫ',
    problem: 'የችግሩ መግለጫ',
    preparation: 'ዝግጅት (በእያንዳንዱ መስመር አንድ ነገር)',
    steps: 'በቁጥር የተደረደሩ ደረጃዎች',
    stepTitle: 'የደረጃ ርዕስ',
    instruction: 'መመሪያ',
    addStep: 'ደረጃ ጨምር',
    removeStep: 'ደረጃ አስወግድ',
    safety: 'የደህንነት ማስጠንቀቂያ',
    professional: 'ባለሙያ መቼ ማግኘት እንዳለብዎ (በእያንዳንዱ መስመር አንድ)',
    image: 'የምስል ማጣቀሻ (አማራጭ)',
    imageUrl: 'የዋና ምስል URL (HTTPS)',
    imageAlt: 'ለተደራሽነት የምስሉ መግለጫ',
    imageCredit: 'የምስል ምስጋና',
    imageSource: 'የምስል ምንጭ URL (HTTPS)',
    video: 'የቪዲዮ ማጣቀሻዎች (አማራጭ)',
    videoTitle: 'የቪዲዮ ማጣቀሻ ርዕስ',
    videoDescription: 'የቪዲዮ ማጣቀሻ መግለጫ',
    englishVideo: 'የእንግሊዝኛ YouTube ፍለጋ/ማጣቀሻ URL (HTTPS)',
    amharicVideo: 'የአማርኛ YouTube ፍለጋ/ማጣቀሻ URL (HTTPS)',
    videoNotice:
      'ውጫዊ የቪዲዮ ማጣቀሻዎችና የፍለጋ ውጤቶች አልተገመገሙም፤ በFix-Mate አልተረጋገጡም።',
    save: 'በመጠባበቅ ላይ አስቀምጥ',
    cancel: 'ይቅር',
    edit: 'አርትዕ',
    viewDetails: 'ዝርዝር አሳይ',
    hideDetails: 'ዝርዝር ደብቅ',
    delete: 'ሰርዝ',
    approve: 'አጽድቅ',
    reject: 'ውድቅ አድርግ',
    confirmDelete: 'ይህን መመሪያ ከዚህ የመተግበሪያ ክፍለ ጊዜ ይሰርዙ?',
    confirm: 'መሰረዙን አረጋግጥ',
    photo: 'ምስል',
    videoRefs: 'የቪዲዮ ማጣቀሻዎች (ያልተረጋገጡ)',
    noVideo: 'የቪዲዮ ማጣቀሻ አልተጨመረም።',
    editedPending:
      'በመጠባበቅ ላይ ተቀምጧል። የተሻሻለው ይዘት ለወደፊት RAG ብቁ ከመሆኑ በፊት እንደገና መጽደቅ አለበት።',
    addedPending:
      'መመሪያው በመጠባበቅ ላይ ተጨምሯል። እስኪጸድቅ ድረስ በደንበኛ መመሪያዎች ውስጥ ወይም ለወደፊት RAG አይገኝም።',
    deleteDone: 'መመሪያው ከዚህ የመተግበሪያ ክፍለ ጊዜ ተሰርዟል።',
    approvalDone:
      'መመሪያው ጸድቋል፤ ለደንበኛ እይታና ለወደፊት RAG ብቁ ነው።',
    rejectionDone: 'መመሪያው ውድቅ ሆኗል፤ ከደንበኛ ዝርዝር ተወግዷል።',
    validation:
      'የእንግሊዝኛና የአማርኛ ርዕሶችን፣ መግለጫዎችን፣ የደህንነት ማስጠንቀቂያዎችን፣ የባለሙያ መመሪያንና ሁሉንም ደረጃዎች ያሟሉ። አማራጭ URL-ዎች HTTPS መሆን አለባቸው።',
  },
} as const;

function getAmharicCategory(category: string) {
  return (
    repairGuides.find((guide) => guide.category === category)?.amharic
      .category ?? category
  );
}

function createGuideDraft(): GuideDraft {
  const category = repairCategories[0];
  return {
    approvalStatus: 'Pending',
    title: '',
    category: category.title,
    categoryIcon: category.icon,
    summary: '',
    problemDescription: '',
    searchKeywords: [],
    heroPhotoUri: '',
    heroPhotoAltText: '',
    photoCredit: '',
    photoSourceUrl: '',
    toolsPreparation: [],
    steps: [{ title: '', instruction: '' }],
    videoTitle: '',
    videoDescription: '',
    amharicVideoSearchUrl: '',
    englishVideoSearchUrl: '',
    amharic: {
      category: getAmharicCategory(category.title),
      title: '',
      summary: '',
      problemDescription: '',
      toolsPreparation: [],
      steps: [{ title: '', instruction: '' }],
      videoTitle: '',
      videoDescription: '',
      amharicVideoSearchUrl: '',
      englishVideoSearchUrl: '',
      hazardWarning: '',
      whenToContactProfessional: [],
    },
    hazardWarning: '',
    whenToContactProfessional: [],
  };
}

function splitLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function isHttpsUrl(value: string) {
  return value.trim() === '' || /^https:\/\//i.test(value.trim());
}

function GuideTextField({
  label,
  value,
  onChangeText,
  multiline = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="sentences"
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.slate400}
        style={[styles.textInput, multiline && styles.textArea]}
        value={value}
      />
    </View>
  );
}

function GuideStatusBadge({
  status,
  language,
}: {
  status: RepairGuideApprovalStatus;
  language: GuideLanguage;
}) {
  const label =
    status === 'Approved'
      ? copy[language].approved
      : status === 'Rejected'
        ? copy[language].rejected
        : copy[language].pending;
  const style =
    status === 'Approved'
      ? styles.approvedBadge
      : status === 'Rejected'
        ? styles.rejectedBadge
        : styles.pendingBadge;

  return (
    <View style={[styles.statusBadge, style]}>
      <Text style={styles.statusBadgeText}>{label}</Text>
    </View>
  );
}

export default function AdminRepairGuideManagement({
  guides,
  onAddGuide,
  onUpdateGuide,
  onUpdateGuideApproval,
  onDeleteGuide,
}: AdminRepairGuideManagementProps) {
  const [language, setLanguage] = useState<GuideLanguage>('en');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'All' | RepairGuideApprovalStatus
  >('All');
  const [draft, setDraft] = useState<GuideDraft | null>(null);
  const [validationError, setValidationError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [expandedGuideId, setExpandedGuideId] = useState<string | null>(null);
  const [pendingDeleteGuideId, setPendingDeleteGuideId] = useState<
    string | null
  >(null);
  const labels = copy[language];
  const isEditing = draft?.id !== undefined;
  const filteredGuides = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return guides.filter((guide) => {
      const statusMatches =
        statusFilter === 'All' || guide.approvalStatus === statusFilter;
      const textMatches =
        query === '' ||
        [
          guide.title,
          guide.category,
          guide.summary,
          guide.amharic.title,
          guide.amharic.category,
          guide.amharic.summary,
        ].some((value) => value.toLocaleLowerCase().includes(query));
      return statusMatches && textMatches;
    });
  }, [guides, search, statusFilter]);

  const startEditing = (guide: RepairGuide) => {
    setDraft({
      ...guide,
      toolsPreparation: [...guide.toolsPreparation],
      steps: guide.steps.map((step) => ({ ...step })),
      whenToContactProfessional: [...guide.whenToContactProfessional],
      amharic: {
        ...guide.amharic,
        toolsPreparation: [...guide.amharic.toolsPreparation],
        steps: guide.amharic.steps.map((step) => ({ ...step })),
        whenToContactProfessional: [
          ...guide.amharic.whenToContactProfessional,
        ],
      },
    });
    setLanguage('en');
    setValidationError('');
    setFeedback('');
  };

  const updateLocalizedText = (key: GuideTextKey, value: string) => {
    setDraft((current) => {
      if (!current) return current;
      return language === 'en'
        ? { ...current, [key]: value }
        : {
            ...current,
            amharic: { ...current.amharic, [key]: value },
          };
    });
  };

  const updateLocalizedList = (
    key: 'toolsPreparation' | 'whenToContactProfessional',
    value: string,
  ) => {
    const items = splitLines(value);
    setDraft((current) => {
      if (!current) return current;
      return language === 'en'
        ? { ...current, [key]: items }
        : { ...current, amharic: { ...current.amharic, [key]: items } };
    });
  };

  const updateStep = (
    index: number,
    key: keyof RepairGuideStep,
    value: string,
  ) => {
    setDraft((current) => {
      if (!current) return current;
      const sourceSteps = language === 'en' ? current.steps : current.amharic.steps;
      const steps = sourceSteps.map((step, stepIndex) =>
        stepIndex === index ? { ...step, [key]: value } : step,
      );
      return language === 'en'
        ? { ...current, steps }
        : { ...current, amharic: { ...current.amharic, steps } };
    });
  };

  const addStep = () => {
    setDraft((current) =>
      current
        ? {
            ...current,
            steps: [...current.steps, { title: '', instruction: '' }],
            amharic: {
              ...current.amharic,
              steps: [
                ...current.amharic.steps,
                { title: '', instruction: '' },
              ],
            },
          }
        : current,
    );
  };

  const removeStep = (index: number) => {
    setDraft((current) =>
      current && current.steps.length > 1
        ? {
            ...current,
            steps: current.steps.filter((_, stepIndex) => stepIndex !== index),
            amharic: {
              ...current.amharic,
              steps: current.amharic.steps.filter(
                (_, stepIndex) => stepIndex !== index,
              ),
            },
          }
        : current,
    );
  };

  const selectCategory = (categoryTitle: string) => {
    const category = repairCategories.find(
      (item) => item.title === categoryTitle,
    );
    if (!category) return;
    setDraft((current) =>
      current
        ? {
            ...current,
            category: category.title,
            categoryIcon: category.icon,
            amharic: {
              ...current.amharic,
              category: getAmharicCategory(category.title),
            },
          }
        : current,
    );
  };

  const saveGuide = () => {
    if (!draft) return;
    const requiredText = [
      draft.title,
      draft.summary,
      draft.problemDescription,
      draft.hazardWarning,
      draft.amharic.title,
      draft.amharic.summary,
      draft.amharic.problemDescription,
      draft.amharic.hazardWarning,
    ];
    const stepContentComplete =
      draft.steps.length > 0 &&
      draft.steps.length === draft.amharic.steps.length &&
      [...draft.steps, ...draft.amharic.steps].every(
        (step) => step.title.trim() !== '' && step.instruction.trim() !== '',
      );
    const professionalGuidanceComplete =
      draft.whenToContactProfessional.some(Boolean) &&
      draft.amharic.whenToContactProfessional.some(Boolean);
    const imageComplete =
      draft.heroPhotoUri.trim() === '' ||
      (draft.heroPhotoAltText.trim() !== '' &&
        draft.photoCredit.trim() !== '' &&
        draft.photoSourceUrl.trim() !== '');
    const urlsValid =
      isHttpsUrl(draft.heroPhotoUri) &&
      isHttpsUrl(draft.photoSourceUrl) &&
      isHttpsUrl(draft.englishVideoSearchUrl) &&
      isHttpsUrl(draft.amharicVideoSearchUrl);

    if (
      requiredText.some((value) => value.trim() === '') ||
      !stepContentComplete ||
      !professionalGuidanceComplete ||
      !imageComplete ||
      !urlsValid
    ) {
      setValidationError(labels.validation);
      return;
    }

    const searchKeywords = Array.from(
      new Set([
        ...draft.searchKeywords,
        draft.title,
        draft.category,
        draft.summary,
        draft.amharic.title,
        draft.amharic.summary,
      ]),
    ).filter(Boolean);
    const { id, ...guideWithoutId } = draft;
    const savedGuide: Omit<RepairGuide, 'id'> = {
      ...guideWithoutId,
      approvalStatus: 'Pending',
      searchKeywords,
      toolsPreparation: [...draft.toolsPreparation],
      steps: draft.steps.map((step) => ({ ...step })),
      whenToContactProfessional: [...draft.whenToContactProfessional],
      amharic: {
        ...draft.amharic,
        category: getAmharicCategory(draft.category),
        amharicVideoSearchUrl: draft.amharicVideoSearchUrl,
        englishVideoSearchUrl: draft.englishVideoSearchUrl,
        toolsPreparation: [...draft.amharic.toolsPreparation],
        steps: draft.amharic.steps.map((step) => ({ ...step })),
        whenToContactProfessional: [
          ...draft.amharic.whenToContactProfessional,
        ],
      },
    };

    if (id) {
      onUpdateGuide({ ...savedGuide, id });
      setValidationError('');
      setDraft(null);
      setFeedback(labels.editedPending);
      return;
    }

    onAddGuide(savedGuide);
    setValidationError('');
    setDraft(null);
    setFeedback(labels.addedPending);
  };

  const deleteGuide = (guide: RepairGuide) => {
    onDeleteGuide(guide.id);
    setPendingDeleteGuideId(null);
    setExpandedGuideId(null);
    setFeedback(labels.deleteDone);
  };

  const renderGuideDetails = (guide: RepairGuide) => {
    const localized = language === 'am' ? guide.amharic : guide;
    return (
      <View style={styles.detailsPanel}>
        <Text style={styles.detailsHeading}>{localized.problemDescription}</Text>
        {localized.toolsPreparation.length > 0 && (
          <Text style={styles.detailsText}>
            {labels.preparation}: {localized.toolsPreparation.join(' · ')}
          </Text>
        )}
        {localized.steps.map((step, index) => (
          <Text key={`${guide.id}-step-${index}`} style={styles.detailsText}>
            {index + 1}. {step.title}: {step.instruction}
          </Text>
        ))}
        <Text style={styles.safetyDetails}>
          {labels.safety}: {localized.hazardWarning}
        </Text>
        <Text style={styles.detailsText}>
          {labels.professional}: {localized.whenToContactProfessional.join(' · ')}
        </Text>
        {guide.heroPhotoUri !== '' && (
          <Text style={styles.detailsText}>
            {labels.photo}: {guide.heroPhotoUri}
          </Text>
        )}
        <Text style={styles.detailsText}>
          {labels.videoRefs}: {guide.englishVideoSearchUrl || labels.noVideo}
        </Text>
        {guide.amharicVideoSearchUrl !== '' && (
          <Text style={styles.detailsText}>
            {labels.amharic}: {guide.amharicVideoSearchUrl}
          </Text>
        )}
        <Text style={styles.videoDisclaimer}>{labels.videoNotice}</Text>
      </View>
    );
  };

  const renderEditor = () => {
    if (!draft) return null;
    const localized =
      language === 'en'
        ? draft
        : draft.amharic;
    const updateCommon = (
      key: keyof Pick<
        RepairGuide,
        | 'heroPhotoUri'
        | 'heroPhotoAltText'
        | 'photoCredit'
        | 'photoSourceUrl'
        | 'englishVideoSearchUrl'
        | 'amharicVideoSearchUrl'
      >,
      value: string,
    ) =>
      setDraft((current) => {
        if (!current) return current;
        if (key === 'englishVideoSearchUrl') {
          return {
            ...current,
            englishVideoSearchUrl: value,
            amharic: { ...current.amharic, englishVideoSearchUrl: value },
          };
        }
        if (key === 'amharicVideoSearchUrl') {
          return {
            ...current,
            amharicVideoSearchUrl: value,
            amharic: { ...current.amharic, amharicVideoSearchUrl: value },
          };
        }
        return { ...current, [key]: value };
      });

    return (
      <View style={styles.editorCard}>
        <View style={styles.editorHeader}>
          <Text style={styles.editorTitle}>
            {isEditing ? labels.editTitle : labels.createTitle}
          </Text>
          <Text style={styles.editorHint}>{labels.bilingualRequired}</Text>
        </View>
        <View style={styles.languageRow}>
          {(['en', 'am'] as const).map((value) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: language === value }}
              key={value}
              onPress={() => setLanguage(value)}
              style={[
                styles.languageButton,
                language === value && styles.languageButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.languageButtonText,
                  language === value && styles.languageButtonTextSelected,
                ]}
              >
                {value === 'en' ? labels.english : labels.amharic}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.fieldLabel}>{labels.category}</Text>
        <View style={styles.categoryOptions}>
          {repairCategories.map((category) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: draft.category === category.title }}
              key={category.title}
              onPress={() => selectCategory(category.title)}
              style={[
                styles.categoryOption,
                draft.category === category.title &&
                  styles.categoryOptionSelected,
              ]}
            >
              <Text
                style={[
                  styles.categoryOptionText,
                  draft.category === category.title &&
                    styles.categoryOptionTextSelected,
                ]}
              >
                {category.icon}{' '}
                {language === 'am'
                  ? getAmharicCategory(category.title)
                  : category.title}
              </Text>
            </Pressable>
          ))}
        </View>

        <GuideTextField
          label={`${labels.title} *`}
          value={localized.title}
          onChangeText={(value) => updateLocalizedText('title', value)}
        />
        <GuideTextField
          label={`${labels.summary} *`}
          value={localized.summary}
          multiline
          onChangeText={(value) => updateLocalizedText('summary', value)}
        />
        <GuideTextField
          label={`${labels.problem} *`}
          value={localized.problemDescription}
          multiline
          onChangeText={(value) =>
            updateLocalizedText('problemDescription', value)
          }
        />
        <GuideTextField
          label={labels.preparation}
          value={localized.toolsPreparation.join('\n')}
          multiline
          onChangeText={(value) => updateLocalizedList('toolsPreparation', value)}
        />

        <Text style={styles.fieldLabel}>{labels.steps} *</Text>
        {(language === 'en' ? draft.steps : draft.amharic.steps).map(
          (step, index) => (
            <View key={`step-${index}`} style={styles.stepEditor}>
              <View style={styles.stepEditorHeader}>
                <Text style={styles.stepEditorTitle}>
                  {index + 1}. {labels.steps}
                </Text>
                {(language === 'en' ? draft.steps : draft.amharic.steps)
                  .length > 1 && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => removeStep(index)}
                    style={styles.removeStepButton}
                  >
                    <Text style={styles.removeStepText}>
                      {labels.removeStep}
                    </Text>
                  </Pressable>
                )}
              </View>
              <GuideTextField
                label={`${labels.stepTitle} *`}
                value={step.title}
                onChangeText={(value) => updateStep(index, 'title', value)}
              />
              <GuideTextField
                label={`${labels.instruction} *`}
                value={step.instruction}
                multiline
                onChangeText={(value) =>
                  updateStep(index, 'instruction', value)
                }
              />
            </View>
          ),
        )}
        <Pressable
          accessibilityRole="button"
          onPress={addStep}
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryButtonText}>＋ {labels.addStep}</Text>
        </Pressable>

        <GuideTextField
          label={`${labels.safety} *`}
          value={localized.hazardWarning}
          multiline
          onChangeText={(value) => updateLocalizedText('hazardWarning', value)}
        />
        <GuideTextField
          label={`${labels.professional} *`}
          value={localized.whenToContactProfessional.join('\n')}
          multiline
          onChangeText={(value) =>
            updateLocalizedList('whenToContactProfessional', value)
          }
        />

        <Text style={styles.formSubheading}>{labels.image}</Text>
        <GuideTextField
          label={labels.imageUrl}
          value={draft.heroPhotoUri}
          placeholder="https://..."
          onChangeText={(value) => updateCommon('heroPhotoUri', value)}
        />
        <GuideTextField
          label={labels.imageAlt}
          value={draft.heroPhotoAltText}
          onChangeText={(value) => updateCommon('heroPhotoAltText', value)}
        />
        <GuideTextField
          label={labels.imageCredit}
          value={draft.photoCredit}
          onChangeText={(value) => updateCommon('photoCredit', value)}
        />
        <GuideTextField
          label={labels.imageSource}
          value={draft.photoSourceUrl}
          placeholder="https://..."
          onChangeText={(value) => updateCommon('photoSourceUrl', value)}
        />

        <Text style={styles.formSubheading}>{labels.video}</Text>
        <GuideTextField
          label={labels.videoTitle}
          value={localized.videoTitle}
          onChangeText={(value) => updateLocalizedText('videoTitle', value)}
        />
        <GuideTextField
          label={labels.videoDescription}
          value={localized.videoDescription}
          multiline
          onChangeText={(value) =>
            updateLocalizedText('videoDescription', value)
          }
        />
        <GuideTextField
          label={labels.englishVideo}
          value={draft.englishVideoSearchUrl}
          placeholder="https://www.youtube.com/results?search_query=..."
          onChangeText={(value) =>
            updateCommon('englishVideoSearchUrl', value)
          }
        />
        <GuideTextField
          label={labels.amharicVideo}
          value={draft.amharicVideoSearchUrl}
          placeholder="https://www.youtube.com/results?search_query=..."
          onChangeText={(value) =>
            updateCommon('amharicVideoSearchUrl', value)
          }
        />
        <Text style={styles.videoDisclaimer}>{labels.videoNotice}</Text>

        {validationError !== '' && (
          <View accessibilityLiveRegion="polite" style={styles.validationBox}>
            <Text style={styles.validationText}>{validationError}</Text>
          </View>
        )}
        <View style={styles.editorActions}>
          <Pressable
            accessibilityRole="button"
            onPress={saveGuide}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>{labels.save}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setDraft(null);
              setValidationError('');
            }}
            style={styles.cancelButton}
          >
            <Text style={styles.cancelButtonText}>{labels.cancel}</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const statusOptions: ('All' | RepairGuideApprovalStatus)[] = [
    'All',
    'Pending',
    'Approved',
    'Rejected',
  ];

  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <View style={styles.headingCopy}>
          <Text style={styles.sectionTitle}>{labels.sectionTitle}</Text>
          <Text style={styles.sectionDescription}>
            {labels.sectionDescription}
          </Text>
        </View>
        <View style={styles.languageRow}>
          {(['en', 'am'] as const).map((value) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                value === 'en' ? 'English management labels' : 'አማርኛ'
              }
              accessibilityState={{ selected: language === value }}
              key={value}
              onPress={() => setLanguage(value)}
              style={[
                styles.languageButton,
                language === value && styles.languageButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.languageButtonText,
                  language === value && styles.languageButtonTextSelected,
                ]}
              >
                {value === 'en' ? 'EN' : 'አማ'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.ragNotice}>
        <Text style={styles.ragNoticeTitle}>{labels.ragHeading}</Text>
        <Text style={styles.ragNoticeText}>{labels.ragNotice}</Text>
      </View>

      {!draft && (
        <>
          <GuideTextField
            label={labels.search}
            value={search}
            onChangeText={setSearch}
          />
          <View style={styles.filterRow}>
            {statusOptions.map((status) => {
              const label =
                status === 'All'
                  ? labels.all
                  : status === 'Pending'
                    ? labels.pending
                    : status === 'Approved'
                      ? labels.approved
                      : labels.rejected;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: statusFilter === status }}
                  key={status}
                  onPress={() => setStatusFilter(status)}
                  style={[
                    styles.filterButton,
                    statusFilter === status && styles.filterButtonSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterButtonText,
                      statusFilter === status &&
                        styles.filterButtonTextSelected,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setDraft(createGuideDraft());
              setLanguage('en');
              setValidationError('');
              setFeedback('');
            }}
            style={styles.addButton}
          >
            <Text style={styles.addButtonText}>＋ {labels.add}</Text>
          </Pressable>
          {feedback !== '' && (
            <View accessibilityLiveRegion="polite" style={styles.feedbackBox}>
              <Text style={styles.feedbackText}>{feedback}</Text>
            </View>
          )}

          {filteredGuides.length > 0 ? (
            filteredGuides.map((guide) => {
              const localized = language === 'am' ? guide.amharic : guide;
              const isExpanded = expandedGuideId === guide.id;
              return (
                <View key={guide.id} style={styles.guideCard}>
                  <View style={styles.guideHeader}>
                    <View style={styles.guideIcon}>
                      <Text style={styles.guideIconText}>
                        {guide.categoryIcon}
                      </Text>
                    </View>
                    <View style={styles.guideInfo}>
                      <Text style={styles.guideTitle}>{localized.title}</Text>
                      <Text style={styles.guideCategory}>
                        {localized.category}
                      </Text>
                    </View>
                    <GuideStatusBadge
                      language={language}
                      status={guide.approvalStatus}
                    />
                  </View>
                  <Text style={styles.guideSummary}>{localized.summary}</Text>
                  <View style={styles.actionRow}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() =>
                        setExpandedGuideId(isExpanded ? null : guide.id)
                      }
                      style={styles.secondaryButton}
                    >
                      <Text style={styles.secondaryButtonText}>
                        {isExpanded ? labels.hideDetails : labels.viewDetails}
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => startEditing(guide)}
                      style={styles.secondaryButton}
                    >
                      <Text style={styles.secondaryButtonText}>
                        {labels.edit}
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setPendingDeleteGuideId(guide.id)}
                      style={styles.deleteButton}
                    >
                      <Text style={styles.deleteButtonText}>
                        {labels.delete}
                      </Text>
                    </Pressable>
                    {guide.approvalStatus !== 'Approved' && (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                          onUpdateGuideApproval(guide.id, 'Approved');
                          setExpandedGuideId(null);
                          setFeedback(labels.approvalDone);
                        }}
                        style={styles.approveButton}
                      >
                        <Text style={styles.approveButtonText}>
                          {labels.approve}
                        </Text>
                      </Pressable>
                    )}
                    {guide.approvalStatus !== 'Rejected' && (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                          onUpdateGuideApproval(guide.id, 'Rejected');
                          setExpandedGuideId(null);
                          setFeedback(labels.rejectionDone);
                        }}
                        style={styles.rejectButton}
                      >
                        <Text style={styles.rejectButtonText}>
                          {labels.reject}
                        </Text>
                      </Pressable>
                    )}
                  </View>
                  {isExpanded && renderGuideDetails(guide)}
                  {pendingDeleteGuideId === guide.id && (
                    <View style={styles.confirmBox}>
                      <Text style={styles.confirmText}>
                        {labels.confirmDelete}
                      </Text>
                      <View style={styles.actionRow}>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => setPendingDeleteGuideId(null)}
                          style={styles.cancelButton}
                        >
                          <Text style={styles.cancelButtonText}>
                            {labels.cancel}
                          </Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => deleteGuide(guide)}
                          style={styles.deleteButton}
                        >
                          <Text style={styles.deleteButtonText}>
                            {labels.confirm}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  )}
                  {guide.approvalStatus === 'Approved' && (
                    <Text style={styles.ragEligibility}>
                      {labels.approved}: {labels.ragEligibility}
                    </Text>
                  )}
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>{labels.empty}</Text>
            </View>
          )}
        </>
      )}

      {draft && renderEditor()}
    </View>
  );
}

const colors = {
  navy: '#173B57',
  teal: '#007B67',
  white: '#FFFFFF',
  border: '#E2E8F0',
  paleLavender: '#E8EAFE',
  paleTeal: '#E8F6F2',
  slate100: '#F1F5F9',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  red: '#B42318',
  green: '#166534',
  amber: '#9A5B13',
} as const;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  headingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  headingCopy: {
    flex: 1,
    minWidth: 200,
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
  },
  sectionDescription: {
    color: colors.slate600,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },
  ragNotice: {
    backgroundColor: colors.paleLavender,
    borderRadius: 12,
    marginBottom: 12,
    padding: 12,
  },
  ragNoticeTitle: {
    color: colors.navy,
    fontSize: 11,
    fontWeight: '800',
  },
  ragNoticeText: {
    color: colors.slate600,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 4,
  },
  languageRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  languageButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 9,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 40,
    minWidth: 48,
    paddingHorizontal: 10,
  },
  languageButtonSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  languageButtonText: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '800',
  },
  languageButtonTextSelected: {
    color: colors.white,
  },
  field: {
    marginTop: 10,
    width: '100%',
  },
  fieldLabel: {
    color: colors.slate600,
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 15,
    marginBottom: 5,
  },
  textInput: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.navy,
    fontSize: 12,
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
    width: '100%',
  },
  textArea: {
    minHeight: 92,
    textAlignVertical: 'top',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginVertical: 10,
  },
  filterButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 12,
  },
  filterButtonSelected: {
    backgroundColor: colors.paleTeal,
    borderColor: colors.teal,
  },
  filterButtonText: {
    color: colors.slate600,
    fontSize: 10,
    fontWeight: '700',
  },
  filterButtonTextSelected: {
    color: colors.teal,
  },
  addButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.navy,
    borderRadius: 10,
    justifyContent: 'center',
    marginBottom: 8,
    minHeight: 44,
    paddingHorizontal: 14,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '800',
  },
  feedbackBox: {
    backgroundColor: colors.paleTeal,
    borderRadius: 9,
    marginBottom: 8,
    padding: 10,
  },
  feedbackText: {
    color: colors.teal,
    fontSize: 10,
    lineHeight: 16,
  },
  guideCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    padding: 13,
  },
  guideHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  guideIcon: {
    alignItems: 'center',
    backgroundColor: colors.paleTeal,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  guideIconText: {
    fontSize: 19,
  },
  guideInfo: {
    flex: 1,
    minWidth: 140,
  },
  guideTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
  },
  guideCategory: {
    color: colors.teal,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
  },
  guideSummary: {
    color: colors.slate600,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 9,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  pendingBadge: {
    backgroundColor: '#FFF7ED',
  },
  approvedBadge: {
    backgroundColor: '#DCFCE7',
  },
  rejectedBadge: {
    backgroundColor: '#FEF2F2',
  },
  statusBadgeText: {
    color: colors.navy,
    fontSize: 9,
    fontWeight: '800',
  },
  actionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 10,
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.slate100,
    borderRadius: 9,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 11,
  },
  secondaryButtonText: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '700',
  },
  approveButton: {
    alignItems: 'center',
    backgroundColor: colors.paleTeal,
    borderRadius: 9,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 11,
  },
  approveButtonText: {
    color: colors.teal,
    fontSize: 10,
    fontWeight: '800',
  },
  rejectButton: {
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 9,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 11,
  },
  rejectButtonText: {
    color: colors.red,
    fontSize: 10,
    fontWeight: '800',
  },
  deleteButton: {
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 9,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 11,
  },
  deleteButtonText: {
    color: colors.red,
    fontSize: 10,
    fontWeight: '800',
  },
  detailsPanel: {
    backgroundColor: colors.slate100,
    borderRadius: 10,
    marginTop: 11,
    padding: 11,
  },
  detailsHeading: {
    color: colors.navy,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 17,
  },
  detailsText: {
    color: colors.slate600,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 7,
  },
  safetyDetails: {
    color: colors.amber,
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 16,
    marginTop: 8,
  },
  videoDisclaimer: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 8,
  },
  ragEligibility: {
    color: colors.green,
    fontSize: 9,
    fontWeight: '700',
    marginTop: 8,
  },
  confirmBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    marginTop: 10,
    padding: 11,
  },
  confirmText: {
    color: colors.navy,
    fontSize: 11,
    fontWeight: '700',
  },
  editorCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 10,
    padding: 14,
    width: '100%',
  },
  editorHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  editorTitle: {
    color: colors.navy,
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
  },
  editorHint: {
    color: colors.slate500,
    fontSize: 10,
  },
  categoryOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 7,
  },
  categoryOption: {
    backgroundColor: colors.slate100,
    borderColor: colors.border,
    borderRadius: 9,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  categoryOptionSelected: {
    backgroundColor: colors.paleTeal,
    borderColor: colors.teal,
  },
  categoryOptionText: {
    color: colors.slate600,
    fontSize: 10,
    fontWeight: '700',
  },
  categoryOptionTextSelected: {
    color: colors.teal,
  },
  stepEditor: {
    backgroundColor: colors.slate100,
    borderRadius: 10,
    marginTop: 8,
    padding: 10,
  },
  stepEditorHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  stepEditorTitle: {
    color: colors.navy,
    fontSize: 11,
    fontWeight: '800',
  },
  removeStepButton: {
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 8,
  },
  removeStepText: {
    color: colors.red,
    fontSize: 10,
    fontWeight: '700',
  },
  formSubheading: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 18,
  },
  validationBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 9,
    marginTop: 12,
    padding: 10,
  },
  validationText: {
    color: colors.red,
    fontSize: 10,
    lineHeight: 16,
  },
  editorActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 10,
    justifyContent: 'center',
    minHeight: 46,
    paddingHorizontal: 14,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '800',
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: colors.slate100,
    borderRadius: 10,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 13,
  },
  cancelButtonText: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    padding: 18,
  },
  emptyText: {
    color: colors.slate600,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
  },
});
