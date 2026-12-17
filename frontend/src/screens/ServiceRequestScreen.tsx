import { useEffect, useState } from 'react';
import type { KeyboardTypeOptions } from 'react-native';
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  getDemoCategoryForTechnician,
  getDemoTechnicianForCategory,
  type DemoTechnician,
} from '../data/demoTechnicians';
import { repairCategories } from '../data/repairCategories';
import type { NewDemoServiceRequest } from '../data/demoServiceRequests';

type ServiceRequestScreenProps = {
  technicians: DemoTechnician[];
  selectedTechnicianId: string | null;
  onBack: () => void;
  onSubmit: (request: NewDemoServiceRequest) => string;
  onViewRequests: () => void;
};

type RequestDraft = {
  technicianId: string | null;
  category: string;
  problemTitle: string;
  problemDescription: string;
  preferredDate: string;
  preferredTime: string;
  location: string;
  additionalNotes: string;
};

type RequiredField = Exclude<
  keyof RequestDraft,
  'technicianId' | 'additionalNotes'
>;
type FieldErrors = Partial<Record<RequiredField, string>>;
type RequestStep = 'form' | 'review' | 'confirmation';

const timeOptions = ['Morning · 8–12', 'Afternoon · 12–4', 'Evening · 4–7'];

function isValidPreferredDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const selectedDate = new Date(year, month - 1, day);

  if (
    selectedDate.getFullYear() !== year ||
    selectedDate.getMonth() !== month - 1 ||
    selectedDate.getDate() !== day
  ) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selectedDate >= today;
}

function FormLabel({
  title,
  required = false,
}: {
  title: string;
  required?: boolean;
}) {
  return (
    <Text style={styles.fieldLabel}>
      {title}
      {required && <Text style={styles.required}> *</Text>}
    </Text>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

export default function ServiceRequestScreen({
  technicians,
  selectedTechnicianId,
  onBack,
  onSubmit,
  onViewRequests,
}: ServiceRequestScreenProps) {
  const approvedTechnicians = technicians.filter(
    ({ approvalStatus }) => approvalStatus === 'Approved',
  );
  const selectableTechnicians = repairCategories.flatMap(({ title }) => {
    const technician = getDemoTechnicianForCategory(title, approvedTechnicians);
    return technician ? [technician] : [];
  });
  const [step, setStep] = useState<RequestStep>('form');
  const [createdRequestId, setCreatedRequestId] = useState<string | null>(null);
  const [technicianOptionsVisible, setTechnicianOptionsVisible] =
    useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [draft, setDraft] = useState<RequestDraft>(() => ({
    technicianId: selectableTechnicians.some(
      ({ id }) => id === selectedTechnicianId,
    )
      ? selectedTechnicianId
      : null,
    category:
      getDemoCategoryForTechnician(
        selectedTechnicianId,
        selectableTechnicians,
      ) ?? '',
    problemTitle: '',
    problemDescription: '',
    preferredDate: '',
    preferredTime: '',
    location: 'Dilla, Ethiopia',
    additionalNotes: '',
  }));

  const techniciansForSelectedCategory = draft.category
    ? selectableTechnicians.filter(
        (technician) =>
          getDemoCategoryForTechnician(
            technician.id,
            selectableTechnicians,
          ) === draft.category,
      )
    : selectableTechnicians;
  const selectedTechnician = techniciansForSelectedCategory.find(
    ({ id }) => id === draft.technicianId,
  );
  const selectedCategory = repairCategories.find(
    ({ title }) => title === draft.category,
  );

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (step === 'review') {
          setStep('form');
        } else {
          onBack();
        }
        return true;
      },
    );

    return () => subscription.remove();
  }, [onBack, step]);

  const updateDraft = <K extends keyof RequestDraft>(
    key: K,
    value: RequestDraft[K],
  ) => {
    setDraft((currentDraft) => ({ ...currentDraft, [key]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [key]: undefined }));
  };

  const updateCategory = (category: string) => {
    setDraft((currentDraft) => ({
      ...currentDraft,
      category,
      technicianId:
        getDemoCategoryForTechnician(
          currentDraft.technicianId,
          selectableTechnicians,
        ) === category
          ? currentDraft.technicianId
          : null,
    }));
    setErrors((currentErrors) => ({ ...currentErrors, category: undefined }));
  };

  const validateDraft = () => {
    const nextErrors: FieldErrors = {};

    if (!draft.category) {
      nextErrors.category = 'Choose a repair category.';
    }
    if (!draft.problemTitle.trim()) {
      nextErrors.problemTitle = 'Enter a short title for the problem.';
    }
    if (!draft.problemDescription.trim()) {
      nextErrors.problemDescription = 'Describe the problem you noticed.';
    }
    if (!isValidPreferredDate(draft.preferredDate)) {
      nextErrors.preferredDate =
        'Enter a valid date today or later in YYYY-MM-DD format.';
    }
    if (!timeOptions.includes(draft.preferredTime)) {
      nextErrors.preferredTime = 'Choose a preferred time.';
    }
    if (!draft.location.trim() || !draft.location.toLocaleLowerCase().includes('dilla')) {
      nextErrors.location = 'Enter a general service area in Dilla.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setTechnicianOptionsVisible(false);
    setStep('review');
  };

  const handleBack = () => {
    if (step === 'review') {
      setStep('form');
      return;
    }
    onBack();
  };

  const completeRequest = () => {
    const requestId = onSubmit({
      technicianId: draft.technicianId,
      category: draft.category,
      problemTitle: draft.problemTitle.trim(),
      description: draft.problemDescription.trim(),
      preferredServiceDate: draft.preferredDate,
      preferredTime: draft.preferredTime,
      location: draft.location.trim(),
      additionalNotes: draft.additionalNotes.trim(),
    });
    setCreatedRequestId(requestId);
    setStep('confirmation');
  };

  const renderError = (field: RequiredField) => {
    const error = errors[field];
    if (!error) return null;

    return (
      <Text accessibilityLiveRegion="polite" style={styles.errorText}>
        {error}
      </Text>
    );
  };

  const renderTextField = ({
    field,
    label,
    value,
    placeholder,
    multiline = false,
    maxLength,
    helper,
    keyboardType = 'default',
  }: {
    field: RequiredField | 'additionalNotes';
    label: string;
    value: string;
    placeholder: string;
    multiline?: boolean;
    maxLength?: number;
    helper?: string;
    keyboardType?: KeyboardTypeOptions;
  }) => (
    <View style={styles.field}>
      <FormLabel
        title={label}
        required={field !== 'additionalNotes'}
      />
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={(text) => updateDraft(field, text)}
        placeholder={placeholder}
        placeholderTextColor={colors.slate400}
        multiline={multiline}
        maxLength={maxLength}
        keyboardType={keyboardType}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.textInput, multiline && styles.multilineInput]}
      />
      {helper && <Text style={styles.helperText}>{helper}</Text>}
      {field !== 'additionalNotes' && renderError(field)}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : Platform.OS === 'android'
              ? 'height'
              : undefined
        }
      >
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
                onPress={handleBack}
                style={({ pressed }) => [
                  styles.backButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.backText}>
                  {step === 'review' ? '← Edit request' : '← Back'}
                </Text>
              </Pressable>
              <Text style={styles.brand}>Fix-Mate</Text>
            </View>

            {step === 'confirmation' ? (
              <View style={styles.confirmationCard}>
                <View style={styles.confirmationIcon}>
                  <Text style={styles.confirmationCheck}>✓</Text>
                </View>
                <Text style={styles.confirmationTitle}>
                  Request added
                </Text>
                <Text style={styles.confirmationMessage}>
                  This request is available in this app session only. It was
                  not sent to a technician and will be cleared when you close
                  or reload the app.
                </Text>
                <View style={styles.confirmationSummary}>
                  <SummaryRow
                    label="Request ID"
                    value={createdRequestId ?? 'Unavailable'}
                  />
                  <SummaryRow
                    label="Category"
                    value={draft.category || 'Not selected'}
                  />
                  <SummaryRow
                    label="Problem"
                    value={draft.problemTitle || 'Not provided'}
                  />
                  <SummaryRow
                    label="Technician"
                    value={selectedTechnician?.fullName ?? 'No preference'}
                  />
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={onViewRequests}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.primaryButtonText}>View my requests</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <Text style={styles.eyebrow}>SERVICE REQUEST · DEMO</Text>
                <Text style={styles.title}>
                  {step === 'review' ? 'Review your request' : 'Tell us what you need'}
                </Text>
                <Text style={styles.intro}>
                  {step === 'review'
                    ? 'Check the details below before completing this demo.'
                    : 'Share a few non-sensitive details so you can preview a service request.'}
                </Text>

                <View style={styles.disclaimer}>
                  <Text style={styles.disclaimerTitle}>
                    Fictional demo — no technician will be contacted
                  </Text>
                  <Text style={styles.disclaimerText}>
                    Request details stay in memory for this app session only.
                    Nothing is sent to a technician or stored in a database;
                    details are cleared when you close or reload the app. Do
                    not enter phone numbers, exact home addresses, access codes
                    or other sensitive information.
                  </Text>
                </View>

                {step === 'form' ? (
                  <>
                    <View style={styles.field}>
                      <FormLabel title="Technician preference" />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{
                          expanded: technicianOptionsVisible,
                        }}
                        onPress={() =>
                          setTechnicianOptionsVisible((visible) => !visible)
                        }
                        style={styles.selectControl}
                      >
                        <Text style={styles.selectValue}>
                          {selectedTechnician?.fullName ?? 'No preference'}
                        </Text>
                        <Text style={styles.selectChevron}>
                          {technicianOptionsVisible ? '⌃' : '⌄'}
                        </Text>
                      </Pressable>
                      {technicianOptionsVisible && (
                        <View style={styles.optionList}>
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => {
                              updateDraft('technicianId', null);
                              setTechnicianOptionsVisible(false);
                            }}
                            style={styles.optionRow}
                          >
                            <Text style={styles.optionName}>No preference</Text>
                            <Text style={styles.optionMeta}>
                              Leave technician open
                            </Text>
                          </Pressable>
                          {techniciansForSelectedCategory.map((technician) => (
                            <Pressable
                              accessibilityRole="button"
                              key={technician.id}
                              onPress={() => {
                                updateDraft('technicianId', technician.id);
                                setTechnicianOptionsVisible(false);
                              }}
                              style={styles.optionRow}
                            >
                              <Text style={styles.optionName}>
                                {technician.fullName}
                              </Text>
                              <Text style={styles.optionMeta}>
                                {technician.specialty} · fictional demo
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      )}
                      <Text style={styles.helperText}>
                        Technician names and availability are fictional demo
                        data.
                      </Text>
                    </View>

                    <View style={styles.field}>
                      <FormLabel title="Repair category" required />
                      <View style={styles.choiceList}>
                        {repairCategories.map((category) => {
                          const isSelected = draft.category === category.title;
                          return (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityState={{ selected: isSelected }}
                              key={category.title}
                              onPress={() =>
                                updateCategory(category.title)
                              }
                              style={[
                                styles.categoryChoice,
                                isSelected && styles.categoryChoiceSelected,
                              ]}
                            >
                              <Text style={styles.categoryIcon}>
                                {category.icon}
                              </Text>
                              <Text
                                style={[
                                  styles.categoryText,
                                  isSelected && styles.categoryTextSelected,
                                ]}
                              >
                                {category.title}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                      {renderError('category')}
                      {selectedCategory?.safetyNote && (
                        <View style={styles.safetyNotice}>
                          <Text style={styles.safetyTitle}>Safety reminder</Text>
                          <Text style={styles.safetyText}>
                            {selectedCategory.safetyNote}
                          </Text>
                        </View>
                      )}
                    </View>

                    {renderTextField({
                      field: 'problemTitle',
                      label: 'Problem title',
                      value: draft.problemTitle,
                      placeholder: 'For example, leaking kitchen tap',
                      maxLength: 100,
                    })}

                    {renderTextField({
                      field: 'problemDescription',
                      label: 'Problem description',
                      value: draft.problemDescription,
                      placeholder:
                        'Describe what you noticed. Do not attempt hazardous repairs.',
                      multiline: true,
                      maxLength: 600,
                      helper: 'Keep details general and avoid personal or sensitive information.',
                    })}

                    {renderTextField({
                      field: 'preferredDate',
                      label: 'Preferred service date',
                      value: draft.preferredDate,
                      placeholder: 'YYYY-MM-DD',
                      keyboardType: 'numbers-and-punctuation',
                      helper: 'Enter today or a future date.',
                    })}

                    <View style={styles.field}>
                      <FormLabel title="Preferred time" required />
                      <View style={styles.timeOptions}>
                        {timeOptions.map((option) => {
                          const isSelected = draft.preferredTime === option;
                          return (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityState={{ selected: isSelected }}
                              key={option}
                              onPress={() =>
                                updateDraft('preferredTime', option)
                              }
                              style={[
                                styles.timeOption,
                                isSelected && styles.timeOptionSelected,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.timeOptionText,
                                  isSelected && styles.timeOptionTextSelected,
                                ]}
                              >
                                {option}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                      {renderError('preferredTime')}
                    </View>

                    {renderTextField({
                      field: 'location',
                      label: 'General service area in Dilla',
                      value: draft.location,
                      placeholder: 'For example, Dilla Central',
                      maxLength: 100,
                      helper: 'Enter a general area only, not an exact home address.',
                    })}

                    {renderTextField({
                      field: 'additionalNotes',
                      label: 'Additional notes (optional)',
                      value: draft.additionalNotes,
                      placeholder: 'Anything else to note?',
                      multiline: true,
                      maxLength: 300,
                      helper: 'Do not include phone numbers, access codes or sensitive details.',
                    })}

                    <View style={styles.safetyNotice}>
                      <Text style={styles.safetyTitle}>Safety first</Text>
                      <Text style={styles.safetyText}>
                        For electrical, gas, structural or other hazardous
                        issues, do not attempt repairs. Contact a qualified
                        professional or local emergency service if there is
                        immediate danger.
                      </Text>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      onPress={validateDraft}
                      style={({ pressed }) => [
                        styles.primaryButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.primaryButtonText}>
                        Review request
                      </Text>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <View style={styles.reviewCard}>
                      <SummaryRow
                        label="Technician"
                        value={selectedTechnician?.fullName ?? 'No preference'}
                      />
                      <SummaryRow label="Category" value={draft.category} />
                      <SummaryRow
                        label="Problem title"
                        value={draft.problemTitle.trim()}
                      />
                      <SummaryRow
                        label="Description"
                        value={draft.problemDescription.trim()}
                      />
                      <SummaryRow
                        label="Preferred date"
                        value={draft.preferredDate}
                      />
                      <SummaryRow
                        label="Preferred time"
                        value={draft.preferredTime}
                      />
                      <SummaryRow
                        label="Service area"
                        value={draft.location.trim()}
                      />
                      <SummaryRow
                        label="Additional notes"
                        value={draft.additionalNotes.trim() || 'None'}
                      />
                    </View>

                    <View style={styles.safetyNotice}>
                      <Text style={styles.safetyTitle}>Safety reminder</Text>
                      <Text style={styles.safetyText}>
                        Contact a qualified professional for electrical, gas,
                        structural or other hazardous concerns. Do not attempt
                        dangerous repairs.
                      </Text>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      onPress={completeRequest}
                      style={({ pressed }) => [
                        styles.primaryButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.primaryButtonText}>
                        Submit demo request
                      </Text>
                    </Pressable>
                  </>
                )}
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  redBackground: '#FFF7ED',
  redText: '#9A3412',
} as const;

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  keyboardAvoidingView: {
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
    fontSize: 27,
    fontWeight: '800',
    marginTop: 6,
  },
  intro: {
    color: colors.slate600,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },
  disclaimer: {
    backgroundColor: colors.paleLavender,
    borderRadius: 14,
    marginTop: 17,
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
  field: {
    marginTop: 20,
  },
  fieldLabel: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  required: {
    color: colors.teal,
  },
  textInput: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.navy,
    fontSize: 14,
    minHeight: 48,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  multilineInput: {
    minHeight: 110,
    paddingTop: 12,
  },
  helperText: {
    color: colors.slate500,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 6,
  },
  errorText: {
    color: colors.redText,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 6,
  },
  selectControl: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: 13,
  },
  selectValue: {
    color: colors.navy,
    flex: 1,
    fontSize: 14,
  },
  selectChevron: {
    color: colors.teal,
    fontSize: 21,
    marginLeft: 8,
  },
  optionList: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
    overflow: 'hidden',
  },
  optionRow: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  optionName: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '700',
  },
  optionMeta: {
    color: colors.slate500,
    fontSize: 11,
    marginTop: 3,
  },
  choiceList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChoice: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  categoryChoiceSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  categoryIcon: {
    fontSize: 15,
    marginRight: 6,
  },
  categoryText: {
    color: colors.slate600,
    fontSize: 11,
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: colors.white,
  },
  safetyNotice: {
    backgroundColor: colors.redBackground,
    borderRadius: 12,
    marginTop: 12,
    padding: 13,
  },
  safetyTitle: {
    color: colors.redText,
    fontSize: 12,
    fontWeight: '800',
  },
  safetyText: {
    color: colors.redText,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  timeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeOption: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  timeOptionSelected: {
    backgroundColor: colors.paleTeal,
    borderColor: colors.teal,
  },
  timeOptionText: {
    color: colors.slate600,
    fontSize: 11,
    fontWeight: '600',
  },
  timeOptionTextSelected: {
    color: colors.teal,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 23,
    minHeight: 50,
    paddingHorizontal: 18,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  reviewCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 20,
    paddingHorizontal: 15,
  },
  summaryRow: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  summaryLabel: {
    color: colors.slate500,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  summaryValue: {
    color: colors.navy,
    fontSize: 13,
    lineHeight: 19,
  },
  confirmationCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 28,
    padding: 20,
  },
  confirmationIcon: {
    alignItems: 'center',
    backgroundColor: colors.paleTeal,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  confirmationCheck: {
    color: colors.teal,
    fontSize: 27,
    fontWeight: '800',
  },
  confirmationTitle: {
    color: colors.navy,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 14,
    textAlign: 'center',
  },
  confirmationMessage: {
    color: colors.slate600,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    textAlign: 'center',
  },
  confirmationSummary: {
    alignSelf: 'stretch',
    backgroundColor: colors.slate100,
    borderRadius: 12,
    marginTop: 18,
    paddingHorizontal: 12,
  },
  pressed: {
    opacity: 0.78,
  },
});
