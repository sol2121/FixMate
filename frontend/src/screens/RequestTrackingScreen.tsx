import { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { demoTechnicians } from '../data/demoTechnicians';
import type { DemoCustomerRating } from '../data/demoRatings';
import {
  type DemoServiceRequest,
  type DemoServiceRequestStatus,
} from '../data/demoServiceRequests';

type RequestTrackingScreenProps = {
  request: DemoServiceRequest | null;
  rating: DemoCustomerRating | null;
  onBack: () => void;
  onOpenPayment: () => void;
  onSubmitRating: (
    requestId: string,
    rating: DemoCustomerRating['rating'],
    feedback: string,
  ) => boolean;
};

type TimelineState = 'complete' | 'current' | 'upcoming' | 'cancelled';

type TimelineEvent = {
  title: string;
  description: string;
  state: TimelineState;
  timestamp: string | null;
};

const progressStages: {
  title: Exclude<DemoServiceRequestStatus, 'Cancelled' | 'Rejected'>;
  description: string;
}[] = [
  { title: 'Pending', description: 'Request is pending in this app session.' },
  { title: 'Accepted', description: 'Fictional technician acceptance update.' },
  { title: 'In Progress', description: 'Simulated service progress update.' },
  { title: 'Completed', description: 'Simulated completion update.' },
];

const demoTimes = ['9:00 AM', '10:15 AM', '1:00 PM', '3:30 PM'];
const ratingOptions: DemoCustomerRating['rating'][] = [1, 2, 3, 4, 5];

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDemoTimestamp(value: string, dayOffset: number) {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day + dayOffset);
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return `${formattedDate} · ${demoTimes[dayOffset]} · simulated`;
}

function buildTimeline(request: DemoServiceRequest): TimelineEvent[] {
  if (request.status === 'Cancelled') {
    return [
      {
        title: 'Pending',
        description: 'Fictional request created.',
        state: 'complete',
        timestamp: formatDemoTimestamp(request.requestDate, 0),
      },
      {
        title: 'Cancelled',
        description: 'Sample cancellation state; no service was booked.',
        state: 'cancelled',
        timestamp: formatDemoTimestamp(request.requestDate, 1),
      },
    ];
  }

  const currentStageIndex = progressStages.findIndex(
    ({ title }) => title === request.status,
  );

  return progressStages.map((stage, index) => {
    const isReached = index <= currentStageIndex;
    const isCurrent =
      index === currentStageIndex && request.status !== 'Completed';

    return {
      title: stage.title,
      description: stage.description,
      state: isCurrent
        ? 'current'
        : isReached
          ? 'complete'
          : 'upcoming',
      timestamp: isReached
        ? formatDemoTimestamp(request.requestDate, index)
        : null,
    };
  });
}

function StatusBadge({ status }: { status: DemoServiceRequestStatus }) {
  const color =
    status === 'Pending'
      ? styles.pendingBadge
      : status === 'Accepted'
        ? styles.acceptedBadge
        : status === 'In Progress'
          ? styles.progressBadge
          : status === 'Completed'
            ? styles.completedBadge
            : styles.cancelledBadge;
  const textColor =
    status === 'Pending'
      ? styles.pendingText
      : status === 'Accepted'
        ? styles.acceptedText
        : status === 'In Progress'
          ? styles.progressText
          : status === 'Completed'
            ? styles.completedText
            : styles.cancelledText;

  return (
    <View style={[styles.statusBadge, color]}>
      <Text style={[styles.statusText, textColor]}>{status}</Text>
    </View>
  );
}

function TimelineItem({
  event,
  index,
  isLast,
}: {
  event: TimelineEvent;
  index: number;
  isLast: boolean;
}) {
  const markerStyle =
    event.state === 'complete'
      ? styles.markerComplete
      : event.state === 'current'
        ? styles.markerCurrent
        : event.state === 'cancelled'
          ? styles.markerCancelled
          : styles.markerUpcoming;
  const markerTextStyle =
    event.state === 'upcoming'
      ? styles.markerTextUpcoming
      : event.state === 'cancelled'
        ? styles.markerTextCancelled
        : styles.markerTextActive;
  const markerText =
    event.state === 'complete'
      ? '✓'
      : event.state === 'cancelled'
        ? '×'
        : event.state === 'current'
          ? '•'
          : String(index + 1);
  const connectorStyle =
    event.state === 'complete'
      ? styles.connectorComplete
      : event.state === 'cancelled'
        ? styles.connectorCancelled
        : styles.connectorUpcoming;

  return (
    <View style={styles.timelineItem}>
      <View style={styles.timelineRail}>
        <View style={[styles.marker, markerStyle]}>
          <Text style={[styles.markerText, markerTextStyle]}>{markerText}</Text>
        </View>
        {!isLast && <View style={[styles.connector, connectorStyle]} />}
      </View>
      <View style={[styles.timelineCopy, isLast && styles.timelineCopyLast]}>
        <View style={styles.timelineTitleRow}>
          <Text
            style={[
              styles.timelineTitle,
              event.state === 'upcoming' && styles.timelineTitleUpcoming,
              event.state === 'cancelled' && styles.timelineTitleCancelled,
            ]}
          >
            {event.title}
          </Text>
          {event.state === 'current' && (
            <Text style={styles.currentLabel}>CURRENT DEMO STATUS</Text>
          )}
        </View>
        <Text style={styles.timelineDescription}>{event.description}</Text>
        <Text style={styles.timelineTimestamp}>
          {event.timestamp ?? 'Not reached · no demo timestamp'}
        </Text>
      </View>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export default function RequestTrackingScreen({
  request,
  rating,
  onBack,
  onOpenPayment,
  onSubmitRating,
}: RequestTrackingScreenProps) {
  const [selectedRating, setSelectedRating] =
    useState<DemoCustomerRating['rating'] | null>(null);
  const [ratingFeedback, setRatingFeedback] = useState('');
  const [ratingError, setRatingError] = useState('');
  const technician = request?.technicianId
    ? demoTechnicians.find(({ id }) => id === request.technicianId)
    : undefined;
  const timeline = request ? buildTimeline(request) : [];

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
              <Text style={styles.backText}>← My requests</Text>
            </Pressable>
            <Text style={styles.brand}>Fix-Mate</Text>
          </View>

          {!request ? (
            <View style={styles.missingState}>
              <Text style={styles.missingTitle}>Tracking unavailable</Text>
              <Text style={styles.missingMessage}>
                This demo request could not be found. Return to My Service
                Requests and select an available sample.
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
                  Back to my requests
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Text style={styles.eyebrow}>SESSION TRACKING · DEMO</Text>
              <Text style={styles.pageTitle}>Request Tracking</Text>

              <View style={styles.disclaimer}>
                <Text style={styles.disclaimerTitle}>
                  Session-only demo tracking
                </Text>
                <Text style={styles.disclaimerText}>
                  This request stays in app memory only. It is not sent to a
                  technician. Status updates and timestamps are simulated;
                  this screen does not show live progress or location.
                </Text>
              </View>

              <View style={styles.requestSummary}>
                <View style={styles.summaryHeader}>
                  <Text style={styles.requestId}>{request.id}</Text>
                  <StatusBadge status={request.status} />
                </View>
                <Text style={styles.problemTitle}>{request.problemTitle}</Text>
                <Text style={styles.category}>{request.category}</Text>
                <View style={styles.dateRow}>
                  <Text style={styles.dateLabel}>Requested</Text>
                  <Text style={styles.dateValue}>
                    {formatDate(request.requestDate)}
                  </Text>
                </View>
                <View style={styles.dateRow}>
                  <Text style={styles.dateLabel}>Preferred service date</Text>
                  <Text style={styles.dateValue}>
                    {formatDate(request.preferredServiceDate)}
                  </Text>
                </View>
              </View>

              <View style={styles.timelineCard}>
                <Text style={styles.sectionTitle}>Progress timeline</Text>
                <Text style={styles.sectionHint}>
                  Sample status history · simulated timestamps
                </Text>
                <View style={styles.timeline}>
                  {timeline.map((event, index) => (
                    <TimelineItem
                      key={event.title}
                      event={event}
                      index={index}
                      isLast={index === timeline.length - 1}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.detailsCard}>
                <Text style={styles.sectionTitle}>Request details</Text>
                <DetailRow label="Category" value={request.category} />
                <DetailRow
                  label="Description"
                  value={request.description}
                />
                {request.preferredTime && (
                  <DetailRow
                    label="Preferred time"
                    value={request.preferredTime}
                  />
                )}
                <DetailRow
                  label="Service area"
                  value={request.location || 'Not provided'}
                />
                {request.additionalNotes && (
                  <DetailRow
                    label="Additional notes"
                    value={request.additionalNotes}
                  />
                )}
              </View>

              <View style={styles.detailsCard}>
                <Text style={styles.sectionTitle}>Technician information</Text>
                {technician ? (
                  <>
                    <DetailRow label="Name" value={technician.fullName} />
                    <DetailRow label="Specialty" value={technician.specialty} />
                    <DetailRow label="Demo location" value={technician.location} />
                  </>
                ) : (
                  <Text style={styles.unassignedText}>
                    No technician is assigned in this fictional request.
                  </Text>
                )}
              </View>

              {request.status === 'Completed' && request.technicianId ? (
                <View style={styles.ratingSection}>
                  <Text style={styles.paymentActionTitle}>
                    Rate this completed service
                  </Text>
                  {rating ? (
                    <>
                      <Text style={styles.ratingSuccess}>
                        Your {rating.rating}-star rating was saved for this
                        service in this app session.
                      </Text>
                      {rating.feedback !== '' && (
                        <Text style={styles.ratingFeedback}>
                          “{rating.feedback}”
                        </Text>
                      )}
                    </>
                  ) : (
                    <>
                      <Text style={styles.paymentActionDescription}>
                        Ratings are available only after the assigned
                        technician marks the request complete. This demo
                        rating is not sent or persisted.
                      </Text>
                      <View style={styles.ratingStars}>
                        {ratingOptions.map((value) => (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Rate this service ${value} of 5 stars`}
                            accessibilityState={{
                              selected: selectedRating === value,
                            }}
                            key={value}
                            onPress={() => {
                              setSelectedRating(value);
                              setRatingError('');
                            }}
                            style={styles.ratingStarButton}
                          >
                            <Text
                              style={[
                                styles.ratingStar,
                                selectedRating !== null &&
                                  value <= selectedRating &&
                                  styles.ratingStarSelected,
                              ]}
                            >
                              {selectedRating !== null &&
                              value <= selectedRating
                                ? '★'
                                : '☆'}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                      <TextInput
                        accessibilityLabel="Optional rating feedback"
                        maxLength={500}
                        multiline
                        onChangeText={setRatingFeedback}
                        placeholder="Optional feedback"
                        placeholderTextColor={colors.slate400}
                        style={styles.ratingInput}
                        textAlignVertical="top"
                        value={ratingFeedback}
                      />
                      {ratingError !== '' && (
                        <Text
                          accessibilityLiveRegion="polite"
                          style={styles.ratingError}
                        >
                          {ratingError}
                        </Text>
                      )}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{
                          disabled: selectedRating === null,
                        }}
                        disabled={selectedRating === null}
                        onPress={() => {
                          if (!request || selectedRating === null) {
                            setRatingError('Choose a rating from 1 to 5 stars.');
                            return;
                          }
                          const saved = onSubmitRating(
                            request.id,
                            selectedRating,
                            ratingFeedback,
                          );
                          if (!saved) {
                            setRatingError(
                              'This request is not eligible or already has a rating.',
                            );
                          }
                        }}
                        style={({ pressed }) => [
                          styles.primaryButton,
                          selectedRating === null && styles.disabledButton,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.primaryButtonText}>
                          Submit rating
                        </Text>
                      </Pressable>
                    </>
                  )}
                  <Text style={styles.ratingDemoNote}>
                    Fictional session demo · no rating is sent to a technician.
                  </Text>
                </View>
              ) : (
                <View style={styles.ratingLocked}>
                  <Text style={styles.paymentActionTitle}>
                    Rating unavailable
                  </Text>
                  <Text style={styles.paymentActionDescription}>
                    You can rate the assigned technician after the service
                    request is marked Completed.
                  </Text>
                </View>
              )}

              {request.status === 'Completed' && (
                <View style={styles.paymentAction}>
                  <Text style={styles.paymentActionTitle}>
                    Review an example payment
                  </Text>
                  <Text style={styles.paymentActionDescription}>
                    Optional payment UI demonstration with fictional sample
                    prices. No money will be charged.
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={onOpenPayment}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>
                      View demo payment options
                    </Text>
                  </Pressable>
                </View>
              )}

              {request.status === 'Cancelled' && (
                <View style={styles.cancelledNotice}>
                  <Text style={styles.cancelledNoticeTitle}>
                    Cancelled demo request
                  </Text>
                  <Text style={styles.cancelledNoticeText}>
                    This sample ends in a cancelled state. It is not marked as
                    completed.
                  </Text>
                </View>
              )}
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
  redBackground: '#FEF2F2',
  redText: '#B42318',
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
  },
  pageTitle: {
    color: colors.navy,
    fontSize: 27,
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
  requestSummary: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
    padding: 15,
  },
  summaryHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  requestId: {
    color: colors.slate500,
    fontSize: 11,
    fontWeight: '700',
    marginRight: 8,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  pendingBadge: {
    backgroundColor: '#FFF7ED',
  },
  pendingText: {
    color: '#9A5B13',
  },
  acceptedBadge: {
    backgroundColor: '#E8F6F2',
  },
  acceptedText: {
    color: '#08785F',
  },
  progressBadge: {
    backgroundColor: colors.paleLavender,
  },
  progressText: {
    color: '#34468A',
  },
  completedBadge: {
    backgroundColor: '#DCFCE7',
  },
  completedText: {
    color: '#166534',
  },
  cancelledBadge: {
    backgroundColor: colors.redBackground,
  },
  cancelledText: {
    color: colors.redText,
  },
  problemTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
    marginTop: 12,
  },
  category: {
    color: colors.teal,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  dateRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  dateLabel: {
    color: colors.slate500,
    fontSize: 11,
    marginRight: 8,
  },
  dateValue: {
    color: colors.slate600,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'right',
  },
  timelineCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    padding: 15,
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
  sectionHint: {
    color: colors.slate500,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  timeline: {
    marginTop: 18,
  },
  timelineItem: {
    flexDirection: 'row',
  },
  timelineRail: {
    alignItems: 'center',
    marginRight: 12,
    width: 28,
  },
  marker: {
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 2,
    height: 28,
    justifyContent: 'center',
    width: 28,
    zIndex: 1,
  },
  markerComplete: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
  },
  markerCurrent: {
    backgroundColor: colors.white,
    borderColor: colors.teal,
  },
  markerCancelled: {
    backgroundColor: colors.redBackground,
    borderColor: colors.redText,
  },
  markerUpcoming: {
    backgroundColor: colors.white,
    borderColor: colors.border,
  },
  markerText: {
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
    textAlign: 'center',
  },
  markerTextActive: {
    color: colors.white,
  },
  markerTextUpcoming: {
    color: colors.slate400,
    fontSize: 10,
  },
  markerTextCancelled: {
    color: colors.redText,
  },
  connector: {
    flex: 1,
    marginVertical: 2,
    minHeight: 43,
    width: 2,
  },
  connectorComplete: {
    backgroundColor: colors.teal,
  },
  connectorCancelled: {
    backgroundColor: colors.redText,
  },
  connectorUpcoming: {
    backgroundColor: colors.border,
  },
  timelineCopy: {
    flex: 1,
    minHeight: 72,
    paddingBottom: 15,
  },
  timelineCopyLast: {
    minHeight: 0,
    paddingBottom: 0,
  },
  timelineTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  timelineTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  timelineTitleUpcoming: {
    color: colors.slate500,
  },
  timelineTitleCancelled: {
    color: colors.redText,
  },
  currentLabel: {
    color: colors.teal,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  timelineDescription: {
    color: colors.slate600,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  timelineTimestamp: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  detailsCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  detailRow: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingVertical: 11,
  },
  detailLabel: {
    color: colors.slate500,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  detailValue: {
    color: colors.navy,
    fontSize: 12,
    lineHeight: 18,
  },
  unassignedText: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
    paddingBottom: 14,
    paddingTop: 10,
  },
  cancelledNotice: {
    backgroundColor: colors.redBackground,
    borderColor: '#FECACA',
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 14,
    padding: 13,
  },
  cancelledNoticeTitle: {
    color: colors.redText,
    fontSize: 13,
    fontWeight: '800',
  },
  cancelledNoticeText: {
    color: colors.redText,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  paymentAction: {
    backgroundColor: colors.paleTeal,
    borderColor: '#B8E1D6',
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 14,
    padding: 14,
  },
  paymentActionTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  paymentActionDescription: {
    color: colors.slate600,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },
  ratingSection: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 14,
    padding: 14,
  },
  ratingLocked: {
    backgroundColor: colors.slate100,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 14,
    padding: 14,
  },
  ratingStars: {
    flexDirection: 'row',
    marginTop: 8,
  },
  ratingStarButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 44,
  },
  ratingStar: {
    color: colors.slate400,
    fontSize: 30,
  },
  ratingStarSelected: {
    color: '#D99A16',
  },
  ratingInput: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.navy,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
    minHeight: 82,
    padding: 10,
  },
  ratingSuccess: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
    marginTop: 8,
  },
  ratingFeedback: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
  ratingError: {
    color: colors.redText,
    fontSize: 11,
    marginTop: 6,
  },
  ratingDemoNote: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  missingState: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 20,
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
    marginTop: 9,
    textAlign: 'center',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 17,
    minHeight: 46,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
