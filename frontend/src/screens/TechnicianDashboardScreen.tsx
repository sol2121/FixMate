import { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import RoleSwitcherBar from '../components/RoleSwitcherBar';
import StatusPill from '../components/StatusPill';
import type {
  DemoServiceRequest,
  DemoServiceRequestStatus,
} from '../data/demoServiceRequests';
import {
  getDemoTechnicianForCategory,
  type DemoTechnician,
} from '../data/demoTechnicians';
import { colors, radii, typography, type WorkspaceRole } from '../theme/tokens';

type TechnicianDashboardScreenProps = {
  technicians: DemoTechnician[];
  requests: DemoServiceRequest[];
  onBack: () => void;
  onSwitchRole?: (role: WorkspaceRole) => void;
  onUpdateRequest: (
    requestId: string,
    status: DemoServiceRequestStatus,
    technicianId: string | null,
  ) => void;
};

type JobQueueTab = 'incoming' | 'active' | 'completed';

const workflowStages: Exclude<DemoServiceRequestStatus, 'Cancelled' | 'Rejected'>[] = [
  'Pending',
  'Accepted',
  'In Progress',
  'Completed',
];

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function MiniProgressBar({ status }: { status: DemoServiceRequestStatus }) {
  if (status === 'Cancelled' || status === 'Rejected') return null;
  const activeIndex = workflowStages.indexOf(status);

  return (
    <View style={styles.progressWrap}>
      <View style={styles.progressTrack}>
        {workflowStages.map((stage, index) => {
          const isReached = index <= activeIndex;
          const isCurrent = index === activeIndex;
          return (
            <View key={stage} style={styles.progressStep}>
              <View
                style={[
                  styles.progressBarSegment,
                  isReached && styles.progressBarSegmentActive,
                ]}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.progressStepLabel,
                  isCurrent && styles.progressStepLabelCurrent,
                ]}
              >
                {stage}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function StatCard({
  label,
  value,
  icon,
  accentColor,
  softBg,
}: {
  label: string;
  value: number | string;
  icon: string;
  accentColor: string;
  softBg: string;
}) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statTopBar, { backgroundColor: accentColor }]} />
      <View style={styles.statHeader}>
        <View style={[styles.statIcon, { backgroundColor: softBg }]}>
          <Text style={[styles.statIconText, { color: accentColor }]}>
            {icon}
          </Text>
        </View>
        <Text style={styles.statValue}>{value}</Text>
      </View>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function TechnicianDashboardScreen({
  technicians,
  requests,
  onBack,
  onSwitchRole,
  onUpdateRequest,
}: TechnicianDashboardScreenProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 920;

  const [selectedTechnicianId, setSelectedTechnicianId] = useState(
    technicians.find((item) => item.fullName === 'Sara Bekele')?.id ??
      technicians[0].id,
  );
  const [isAvailable, setIsAvailable] = useState(true);
  const [activeQueue, setActiveQueue] = useState<JobQueueTab>('incoming');
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(
    null,
  );
  const [confirmDeclineId, setConfirmDeclineId] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<{
    requestId: string;
    message: string;
    previousStatus: DemoServiceRequestStatus;
    previousTechnicianId: string | null;
  } | null>(null);

  const technician =
    technicians.find(({ id }) => id === selectedTechnicianId) ?? technicians[0];

  const approvedTechnicians = useMemo(
    () =>
      technicians.filter(({ approvalStatus }) => approvalStatus === 'Approved'),
    [technicians],
  );

  const assignedRequests = useMemo(
    () =>
      requests.filter(({ technicianId }) => technicianId === technician.id),
    [requests, technician.id],
  );

   const incomingRequests = useMemo(
    () =>
      requests.filter(
        (request) =>
          request.status === 'Pending' &&
          (
            request.technicianId === technician.id ||
            (
              request.technicianId === null &&
              getDemoTechnicianForCategory(
                request.category,
                approvedTechnicians,
              )?.id === technician.id
            )
          ),
      ),
    [approvedTechnicians, requests, technician.id],
  );
  const activeJobs = useMemo(
    () =>
      assignedRequests.filter(
        ({ status }) => status === 'Accepted' || status === 'In Progress',
      ),
    [assignedRequests],
  );

  const completedJobs = useMemo(
    () => assignedRequests.filter(({ status }) => status === 'Completed'),
    [assignedRequests],
  );

  const displayedRequests =
    activeQueue === 'incoming'
      ? incomingRequests
      : activeQueue === 'active'
        ? activeJobs
        : completedJobs;

  const handleRequestAction = (
    request: DemoServiceRequest,
    nextStatus: DemoServiceRequestStatus,
    actionLabel: string,
  ) => {
    const previousStatus = request.status;
    const previousTechnicianId = request.technicianId;

    onUpdateRequest(
      request.id,
      nextStatus,
      nextStatus === 'Cancelled' ? null : technician.id,
    );
    setConfirmDeclineId(null);
    setExpandedRequestId(null);
    setLastAction({
      requestId: request.id,
      message: `${request.problemTitle} marked as ${actionLabel}.`,
      previousStatus,
      previousTechnicianId,
    });
  };

  const handleUndo = () => {
    if (!lastAction) return;
    onUpdateRequest(
      lastAction.requestId,
      lastAction.previousStatus,
      lastAction.previousTechnicianId,
    );
    setLastAction(null);
  };

  const renderRequestCard = (request: DemoServiceRequest) => {
    const isExpanded = expandedRequestId === request.id;
    const isConfirmingDecline = confirmDeclineId === request.id;

    return (
      <View key={request.id} style={styles.requestCard}>
        <View style={styles.requestTop}>
          <View style={styles.requestTopLeft}>
            <Text style={styles.requestId}>{request.id}</Text>
            <View style={styles.categoryChip}>
              <Text style={styles.categoryChipText}>{request.category}</Text>
            </View>
          </View>
          <StatusPill label={request.status} compact />
        </View>

        <Text style={styles.requestTitle}>{request.problemTitle}</Text>

        <View style={styles.metaStrip}>
          <Text style={styles.metaItem}>
            📍 {request.location || 'Dilla area'}
          </Text>
          <Text style={styles.metaItem}>
            📅 Preferred: {formatDate(request.preferredServiceDate)}
            {request.preferredTime ? ` · ${request.preferredTime}` : ''}
          </Text>
        </View>

        <MiniProgressBar status={request.status} />

        {isExpanded && (
          <View style={styles.requestDetails}>
            <Text style={styles.detailLabel}>Customer problem description</Text>
            <Text style={styles.detailText}>{request.description}</Text>
            <Text style={styles.detailMeta}>
              Submitted on {formatDate(request.requestDate)} · Demo session data
            </Text>
          </View>
        )}

        {isConfirmingDecline ? (
          <View style={styles.confirmDeclineBox}>
            <Text style={styles.confirmDeclineText}>
              Decline this request? You can still undo immediately after.
            </Text>
            <View style={styles.confirmDeclineActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmDeclineId(null)}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.secondaryButtonText}>Keep</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  handleRequestAction(request, 'Cancelled', 'Declined')
                }
                style={({ pressed }) => [
                  styles.dangerButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.dangerButtonText}>Confirm Decline</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.requestActions}>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                setExpandedRequestId(isExpanded ? null : request.id)
              }
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.secondaryButtonText}>
                {isExpanded ? 'Hide details' : 'View details'}
              </Text>
            </Pressable>

            {request.status === 'Pending' && (
              <>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setConfirmDeclineId(request.id)}
                  style={({ pressed }) => [
                    styles.declineOutlineButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.declineOutlineText}>Decline</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    handleRequestAction(request, 'Accepted', 'Accepted')
                  }
                  style={({ pressed }) => [
                    styles.primaryActionButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.primaryActionText}>✓ Accept Job</Text>
                </Pressable>
              </>
            )}

            {request.status === 'Accepted' && (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  handleRequestAction(request, 'In Progress', 'In Progress')
                }
                style={({ pressed }) => [
                  styles.primaryActionButton,
                  { backgroundColor: colors.primary },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryActionText}>⚙ Start Job</Text>
              </Pressable>
            )}

            {request.status === 'In Progress' && (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  handleRequestAction(request, 'Completed', 'Completed')
                }
                style={({ pressed }) => [
                  styles.primaryActionButton,
                  { backgroundColor: colors.greenText },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryActionText}>★ Mark Complete</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
    );
  };

  const leftColumn = (
    <View style={[styles.leftColumn, isWide && styles.leftColumnWide]}>
      <View style={styles.sectionHeaderCompact}>
        <Text style={styles.sectionTitle}>Active Technician Profile</Text>
        <Text style={styles.sectionHint}>
          Switch technician to preview different specialties
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.technicianChoices}
      >
        {technicians.map((item) => {
          const isSelected = item.id === technician.id;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              key={item.id}
              onPress={() => {
                setSelectedTechnicianId(item.id);
                setExpandedRequestId(null);
                setConfirmDeclineId(null);
              }}
              style={({ pressed }) => [
                styles.technicianChoice,
                isSelected && styles.technicianChoiceSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.technicianChoiceInitials,
                  isSelected && styles.technicianChoiceInitialsSelected,
                ]}
              >
                {item.initials}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.technicianChoiceName,
                  isSelected && styles.technicianChoiceNameSelected,
                ]}
              >
                {item.fullName.split(' ')[0]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.profileCard}>
        <View style={styles.profileTop}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{technician.initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{technician.fullName}</Text>
            <Text style={styles.profileSpecialty}>{technician.specialty}</Text>
            <Text style={styles.profileLocation}>📍 {technician.location}</Text>
          </View>
          <StatusPill label={technician.approvalStatus} compact />
        </View>

        <View
          style={[
            styles.availabilityBanner,
            isAvailable ? styles.availabilityOnline : styles.availabilityOffline,
          ]}
        >
          <View style={styles.availabilityCopy}>
            <View style={styles.availabilityTitleRow}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isAvailable
                      ? colors.teal
                      : colors.textMuted,
                  },
                ]}
              />
              <Text style={styles.availabilityTitle}>
                {isAvailable
                  ? 'Online · Accepting New Jobs'
                  : 'Offline · New Requests Paused'}
              </Text>
            </View>
            <Text style={styles.availabilitySub}>
              Display toggle for this session preview
            </Text>
          </View>
          <Switch
            accessibilityLabel="Toggle availability status"
            onValueChange={setIsAvailable}
            thumbColor={colors.white}
            trackColor={{ false: colors.borderStrong, true: '#5EEAD4' }}
            value={isAvailable}
          />
        </View>
      </View>

      <View style={styles.statsGrid}>
        <StatCard
          accentColor={colors.amberText}
          softBg={colors.amberBg}
          icon="⏳"
          label="New Requests"
          value={incomingRequests.length}
        />
        <StatCard
          accentColor={colors.primary}
          softBg={colors.primarySoft}
          icon="⚙"
          label="Active Jobs"
          value={activeJobs.length}
        />
        <StatCard
          accentColor={colors.greenText}
          softBg={colors.greenBg}
          icon="✓"
          label="Completed"
          value={completedJobs.length}
        />
        <StatCard
          accentColor={colors.teal}
          softBg={colors.tealSoft}
          icon="★"
          label="Demo Rating"
          value={`${technician.rating} / 5`}
        />
      </View>
    </View>
  );

  const rightColumn = (
    <View style={[styles.rightColumn, isWide && styles.rightColumnWide]}>
      <View style={styles.queueHeader}>
        <View>
          <Text style={styles.sectionTitle}>Job Queue</Text>
          <Text style={styles.sectionHint}>
            Follow each request from acceptance to completion
          </Text>
        </View>
      </View>

      <View style={styles.segmentedTabs} accessibilityRole="tablist">
        {(
          [
            {
              key: 'incoming',
              label: 'New Requests',
              count: incomingRequests.length,
            },
            { key: 'active', label: 'Active Jobs', count: activeJobs.length },
            {
              key: 'completed',
              label: 'Completed',
              count: completedJobs.length,
            },
          ] as { key: JobQueueTab; label: string; count: number }[]
        ).map((tab) => {
          const isSelected = activeQueue === tab.key;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              onPress={() => setActiveQueue(tab.key)}
              style={({ pressed }) => [
                styles.segmentTab,
                isSelected && styles.segmentTabSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.segmentTabText,
                  isSelected && styles.segmentTabTextSelected,
                ]}
              >
                {tab.label}
              </Text>
              <View
                style={[
                  styles.tabBadge,
                  isSelected && styles.tabBadgeSelected,
                ]}
              >
                <Text
                  style={[
                    styles.tabBadgeText,
                    isSelected && styles.tabBadgeTextSelected,
                  ]}
                >
                  {tab.count}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {lastAction && (
        <View accessibilityLiveRegion="polite" style={styles.toastBanner}>
          <Text style={styles.toastText}>{lastAction.message}</Text>
          <View style={styles.toastActions}>
            <Pressable
              accessibilityRole="button"
              onPress={handleUndo}
              style={styles.undoButton}
            >
              <Text style={styles.undoButtonText}>Undo</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss notification"
              onPress={() => setLastAction(null)}
              style={styles.dismissToastButton}
            >
              <Text style={styles.dismissToastText}>✕</Text>
            </Pressable>
          </View>
        </View>
      )}

      {displayedRequests.length > 0 ? (
        displayedRequests.map(renderRequestCard)
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>
            {activeQueue === 'incoming'
              ? '📥'
              : activeQueue === 'active'
                ? '🧰'
                : '✅'}
          </Text>
          <Text style={styles.emptyTitle}>
            {activeQueue === 'incoming'
              ? 'No new requests right now'
              : activeQueue === 'active'
                ? 'No active jobs in progress'
                : 'No completed jobs yet'}
          </Text>
          <Text style={styles.emptyText}>
            {activeQueue === 'incoming'
              ? `New customer requests matching ${technician.specialty} will appear here.`
              : activeQueue === 'active'
                ? 'Accept a request from New Requests to start tracking your work.'
                : 'Jobs you mark complete during this session will appear here.'}
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <RoleSwitcherBar
        currentRole="technician"
        onSelectRole={(role) => {
          if (onSwitchRole) {
            onSwitchRole(role);
          } else if (role === 'customer') {
            onBack();
          }
        }}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.eyebrow}>TECHNICIAN WORKSPACE</Text>
              <Text style={styles.title}>Technician Dashboard</Text>
              <Text style={styles.subtitle}>
                Manage availability, accept local repair jobs, and update live
                progress.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.backButtonText}>← Customer Home</Text>
            </Pressable>
          </View>

          <View style={isWide ? styles.twoColumnLayout : styles.stackLayout}>
            {leftColumn}
            {rightColumn}
          </View>

          <Text style={styles.footer}>
            Session-only demo · Customer requests created in this session
            appear in real time when matched to this specialty.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.bg,
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    paddingBottom: 36,
    paddingHorizontal: 18,
  },
  container: {
    maxWidth: 1160,
    paddingTop: 18,
    width: '100%',
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  eyebrow: {
    color: colors.teal,
    fontSize: typography.eyebrow,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: colors.navy,
    fontSize: typography.pageTitle,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 4,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    marginTop: 4,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 14,
  },
  backButtonText: {
    color: colors.navy,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  twoColumnLayout: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 24,
  },
  stackLayout: {
    flexDirection: 'column',
    gap: 20,
  },
  leftColumn: {
    width: '100%',
  },
  leftColumnWide: {
    flex: 0.9,
    maxWidth: 420,
  },
  rightColumn: {
    width: '100%',
  },
  rightColumnWide: {
    flex: 1.3,
  },
  sectionHeaderCompact: {
    marginBottom: 8,
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: typography.cardTitle,
    fontWeight: '800',
  },
  sectionHint: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    lineHeight: 18,
    marginTop: 2,
  },
  technicianChoices: {
    gap: 8,
    paddingBottom: 4,
  },
  technicianChoice: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 54,
    minWidth: 84,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  technicianChoiceSelected: {
    backgroundColor: colors.tealSoft,
    borderColor: colors.teal,
    borderWidth: 1.5,
  },
  technicianChoiceInitials: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    fontWeight: '800',
  },
  technicianChoiceInitialsSelected: {
    color: colors.teal,
  },
  technicianChoiceName: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: '600',
    marginTop: 2,
  },
  technicianChoiceNameSelected: {
    color: colors.navy,
    fontWeight: '800',
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    marginTop: 12,
    padding: 16,
  },
  profileTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.tealSoft,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  avatarText: {
    color: colors.teal,
    fontSize: 18,
    fontWeight: '800',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: colors.navy,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
  profileSpecialty: {
    color: colors.teal,
    fontSize: typography.bodySmall,
    fontWeight: '700',
    marginTop: 2,
  },
  profileLocation: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    marginTop: 3,
  },
  availabilityBanner: {
    alignItems: 'center',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  availabilityOnline: {
    backgroundColor: colors.tealSoft,
    borderColor: colors.tealBorder,
  },
  availabilityOffline: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.border,
  },
  availabilityCopy: {
    flex: 1,
    paddingRight: 10,
  },
  availabilityTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  statusDot: {
    borderRadius: 5,
    height: 9,
    width: 9,
  },
  availabilityTitle: {
    color: colors.navy,
    fontSize: typography.bodySmall,
    fontWeight: '800',
  },
  availabilitySub: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    marginTop: 3,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  statCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexBasis: '47%',
    flexGrow: 1,
    overflow: 'hidden',
    padding: 14,
  },
  statTopBar: {
    height: 3,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  statHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statIcon: {
    alignItems: 'center',
    borderRadius: radii.sm,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  statIconText: {
    fontSize: 15,
    fontWeight: '800',
  },
  statValue: {
    color: colors.navy,
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: '700',
    marginTop: 8,
  },
  queueHeader: {
    marginBottom: 12,
  },
  segmentedTabs: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: 4,
    padding: 4,
  },
  segmentTab: {
    alignItems: 'center',
    borderRadius: radii.sm,
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  segmentTabSelected: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
  },
  segmentTabText: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    fontWeight: '600',
  },
  segmentTabTextSelected: {
    color: colors.navy,
    fontWeight: '800',
  },
  tabBadge: {
    alignItems: 'center',
    backgroundColor: colors.border,
    borderRadius: radii.pill,
    justifyContent: 'center',
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tabBadgeSelected: {
    backgroundColor: colors.tealSoft,
  },
  tabBadgeText: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: '800',
  },
  tabBadgeTextSelected: {
    color: colors.teal,
  },
  toastBanner: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: radii.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  toastText: {
    color: colors.white,
    flex: 1,
    fontSize: typography.bodySmall,
    fontWeight: '600',
  },
  toastActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  undoButton: {
    backgroundColor: colors.teal,
    borderRadius: radii.sm,
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  undoButtonText: {
    color: colors.white,
    fontSize: typography.caption,
    fontWeight: '800',
  },
  dismissToastButton: {
    alignItems: 'center',
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  dismissToastText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  requestCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    marginTop: 12,
    padding: 16,
  },
  requestTop: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  requestTopLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  requestId: {
    color: colors.textMuted,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  categoryChip: {
    backgroundColor: colors.tealSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  categoryChipText: {
    color: colors.teal,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  requestTitle: {
    color: colors.navy,
    fontSize: typography.cardTitle,
    fontWeight: '800',
    lineHeight: 23,
    marginTop: 10,
  },
  metaStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 8,
  },
  metaItem: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
  },
  progressWrap: {
    marginTop: 14,
  },
  progressTrack: {
    flexDirection: 'row',
    gap: 6,
  },
  progressStep: {
    flex: 1,
  },
  progressBarSegment: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: 4,
    height: 5,
    width: '100%',
  },
  progressBarSegmentActive: {
    backgroundColor: colors.teal,
  },
  progressStepLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  progressStepLabelCurrent: {
    color: colors.navy,
    fontWeight: '800',
  },
  requestDetails: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radii.md,
    marginTop: 12,
    padding: 12,
  },
  detailLabel: {
    color: colors.navy,
    fontSize: typography.caption,
    fontWeight: '800',
    marginBottom: 4,
  },
  detailText: {
    color: colors.text,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },
  detailMeta: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    marginTop: 6,
  },
  confirmDeclineBox: {
    backgroundColor: colors.redBg,
    borderColor: colors.redBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    marginTop: 14,
    padding: 12,
  },
  confirmDeclineText: {
    color: colors.redText,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  confirmDeclineActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  requestActions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radii.md,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 14,
  },
  secondaryButtonText: {
    color: colors.navy,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  declineOutlineButton: {
    alignItems: 'center',
    backgroundColor: colors.redBg,
    borderColor: colors.redBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 14,
  },
  declineOutlineText: {
    color: colors.redText,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  dangerButton: {
    alignItems: 'center',
    backgroundColor: colors.redText,
    borderRadius: radii.md,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 14,
  },
  dangerButtonText: {
    color: colors.white,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  primaryActionButton: {
    alignItems: 'center',
    backgroundColor: colors.teal,
    borderRadius: radii.md,
    flexGrow: 1,
    justifyContent: 'center',
    minHeight: 46,
    paddingHorizontal: 16,
  },
  primaryActionText: {
    color: colors.white,
    fontSize: typography.bodySmall,
    fontWeight: '800',
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    marginTop: 12,
    padding: 28,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTitle: {
    color: colors.navy,
    fontSize: typography.subtitle,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    marginTop: 6,
    maxWidth: 360,
    textAlign: 'center',
  },
  footer: {
    color: colors.textMuted,
    fontSize: typography.caption,
    lineHeight: 18,
    marginTop: 24,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
