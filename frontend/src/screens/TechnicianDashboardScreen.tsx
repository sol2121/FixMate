import { useThemedStyles } from '../theme/ThemeContext';
import { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { demoServiceRequests, type DemoServiceRequest, type DemoServiceRequestStatus } from '../data/demoServiceRequests';
import { demoTechnicians } from '../data/demoTechnicians';

type TechnicianDashboardScreenProps = {
  requests: DemoServiceRequest[];
  onBack: () => void;
  onUpdateRequest: (
    requestId: string,
    status: DemoServiceRequestStatus,
    technicianId: string | null,
  ) => void;
};

const categoryBySpecialty: Record<string, string> = {
  'Electrical Repair': 'Electrical',
  Plumbing: 'Plumbing',
  'Appliance Repair': 'Home Appliances',
  'Electronics Repair': 'Electronics',
  'Computer & IT': 'Computer & IT',
  'Furniture Repair': 'Furniture',
};

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: number | string;
  icon: string;
  accent: 'teal' | 'blue' | 'green' | 'amber';
}) {
  const styles = useThemedStyles(baseStyles);
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, styles[`statIcon_${accent}`]]}>
        <Text
          style={[
            styles.statIconText,
            styles[`statIconText_${accent}`],
          ]}
        >
          {icon}
        </Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function StatusBadge({ status }: { status: DemoServiceRequestStatus }) {
  const styles = useThemedStyles(baseStyles);
  const style =
    status === 'Pending'
      ? styles.statusPending
      : status === 'Accepted'
        ? styles.statusAccepted
        : status === 'In Progress'
          ? styles.statusProgress
          : status === 'Completed'
            ? styles.statusCompleted
            : styles.statusCancelled;

  return (
    <View style={[styles.statusBadge, style]}>
      <Text style={styles.statusText}>{status}</Text>
    </View>
  );
}

export default function TechnicianDashboardScreen({
  requests,
  onBack,
  onUpdateRequest,
}: TechnicianDashboardScreenProps) {
  const styles = useThemedStyles(baseStyles);
  const [selectedTechnicianId, setSelectedTechnicianId] = useState(
    demoTechnicians.find((technician) => technician.fullName === 'Sara Bekele')
      ?.id ?? demoTechnicians[0].id,
  );
  const [isAvailable, setIsAvailable] = useState(true);
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(
    null,
  );

  const technician =
    demoTechnicians.find(({ id }) => id === selectedTechnicianId) ??
    demoTechnicians[0];
  const assignedRequests = requests.filter(
    ({ technicianId }) => technicianId === technician.id,
  );
  const incomingRequests = requests.filter(
    (request) =>
      request.status === 'Pending' &&
      (request.technicianId === null ||
        request.technicianId === technician.id) &&
      categoryBySpecialty[technician.specialty] === request.category,
  );
  const visibleRequests = [
    ...incomingRequests,
    ...assignedRequests.filter(
      (request) => request.status !== 'Cancelled',
    ),
  ].filter(
    (request, index, list) =>
      list.findIndex(({ id }) => id === request.id) === index,
  );

  const handleRequestAction = (
    request: DemoServiceRequest,
    status: DemoServiceRequestStatus,
  ) => {
    onUpdateRequest(
      request.id,
      status,
      status === 'Cancelled' ? null : technician.id,
    );
    setExpandedRequestId(null);
  };

  const renderRequest = (request: DemoServiceRequest, isIncoming: boolean) => {
    const isExpanded = expandedRequestId === request.id;

    return (
      <View key={request.id} style={styles.requestCard}>
        <View style={styles.requestTop}>
          <Text style={styles.requestId}>{request.id}</Text>
          <StatusBadge status={request.status} />
        </View>
        <Text style={styles.requestTitle}>{request.problemTitle}</Text>
        <View style={styles.requestMetaRow}>
          <Text style={styles.requestCategory}>{request.category}</Text>
          <Text style={styles.requestDate}>
            Preferred · {formatDate(request.preferredServiceDate)}
          </Text>
        </View>
        {isExpanded && (
          <View style={styles.requestDetails}>
            <Text style={styles.detailLabel}>Fictional request details</Text>
            <Text style={styles.detailText}>{request.description}</Text>
            <Text style={styles.detailText}>
              Request date: {formatDate(request.requestDate)}
            </Text>
            <Text style={styles.detailText}>
              Service area: {request.location || 'Not provided'}
            </Text>
          </View>
        )}
        <View style={styles.requestActions}>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              setExpandedRequestId(isExpanded ? null : request.id)
            }
            style={styles.detailsButton}
          >
            <Text style={styles.detailsButtonText}>
              {isExpanded ? 'Hide details' : 'View details'}
            </Text>
          </Pressable>
          {request.status === 'Pending' && (
            <>
              <Pressable
                accessibilityRole="button"
                onPress={() => handleRequestAction(request, 'Cancelled')}
                style={styles.declineButton}
              >
                <Text style={styles.declineButtonText}>Decline</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => handleRequestAction(request, 'Accepted')}
                style={styles.acceptButton}
              >
                <Text style={styles.acceptButtonText}>Accept</Text>
              </Pressable>
            </>
          )}
          {request.status === 'Accepted' && !isIncoming && (
            <Pressable
              accessibilityRole="button"
              onPress={() => handleRequestAction(request, 'In Progress')}
              style={styles.acceptButton}
            >
              <Text style={styles.acceptButtonText}>Start job</Text>
            </Pressable>
          )}
          {request.status === 'In Progress' && !isIncoming && (
            <Pressable
              accessibilityRole="button"
              onPress={() => handleRequestAction(request, 'Completed')}
              style={styles.acceptButton}
            >
              <Text style={styles.acceptButtonText}>Mark complete</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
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
              <Text style={styles.backButtonText}>← Return to welcome page</Text>
            </Pressable>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>TECHNICIAN DEMO</Text>
            </View>
          </View>

          <Text style={styles.eyebrow}>FIXMATE · TECHNICIAN SPACE</Text>
          <Text style={styles.title}>Technician Dashboard</Text>
          <Text style={styles.subtitle}>
            Review sample service requests and manage your demo workload.
          </Text>

          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerTitle}>
              Fictional demonstration dashboard
            </Text>
            <Text style={styles.disclaimerText}>
              All profiles, requests, ratings and activity are sample data.
              Changes remain temporary in this frontend only. No technician or
              customer is notified and no database is updated.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Choose demo technician</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.technicianChoices}
          >
            {demoTechnicians.map((item) => {
              const isSelected = item.id === technician.id;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  key={item.id}
                  onPress={() => {
                    setSelectedTechnicianId(item.id);
                    setExpandedRequestId(null);
                  }}
                  style={[
                    styles.technicianChoice,
                    isSelected && styles.technicianChoiceSelected,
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
                <Text style={styles.profileSpecialty}>
                  {technician.specialty}
                </Text>
                <Text style={styles.profileLocation}>{technician.location}</Text>
              </View>
              <View style={styles.demoPill}>
                <Text style={styles.demoPillText}>DEMO</Text>
              </View>
            </View>
            <View style={styles.profileBottom}>
              <View style={styles.ratingBlock}>
                <Text style={styles.ratingValue}>★ {technician.rating}</Text>
                <Text style={styles.ratingLabel}>
                  fictional · {technician.reviewCount} reviews
                </Text>
              </View>
              <View style={styles.availability}>
                <View style={styles.availabilityCopy}>
                  <Text style={styles.availabilityTitle}>Availability</Text>
                  <Text
                    style={[
                      styles.availabilityValue,
                      !isAvailable && styles.availabilityValueOff,
                    ]}
                  >
                    {isAvailable ? 'Available' : 'Unavailable'}
                  </Text>
                </View>
                <Switch
                  accessibilityLabel="Toggle demo availability"
                  onValueChange={setIsAvailable}
                  thumbColor="#FFFFFF"
                  trackColor={{ false: '#CBD5E1', true: '#74C9B4' }}
                  value={isAvailable}
                />
              </View>
            </View>
            <Text style={styles.temporaryHint}>
              Availability toggle is for display only.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Fictional overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              accent="teal"
              icon="▤"
              label="Total assigned jobs"
              value={assignedRequests.length}
            />
            <StatCard
              accent="amber"
              icon="◷"
              label="Pending requests"
              value={
                assignedRequests.filter(({ status }) => status === 'Pending')
                  .length + incomingRequests.length
              }
            />
            <StatCard
              accent="blue"
              icon="✓"
              label="Accepted jobs"
              value={
                assignedRequests.filter(({ status }) => status === 'Accepted')
                  .length
              }
            />
            <StatCard
              accent="amber"
              icon="↻"
              label="In progress"
              value={
                assignedRequests.filter(({ status }) => status === 'In Progress')
                  .length
              }
            />
            <StatCard
              accent="green"
              icon="★"
              label="Completed jobs"
              value={
                assignedRequests.filter(({ status }) => status === 'Completed')
                  .length
              }
            />
            <StatCard
              accent="blue"
              icon="☆"
              label="Demo rating"
              value={`${technician.rating} / 5`}
            />
          </View>

          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionTitle}>Incoming requests</Text>
              <Text style={styles.sectionHint}>
                Unassigned samples matching this demo specialty
              </Text>
            </View>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>
                {incomingRequests.length}
              </Text>
            </View>
          </View>
          {incomingRequests.length ? (
            incomingRequests.map((request) => renderRequest(request, true))
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No incoming sample requests</Text>
              <Text style={styles.emptyText}>
                There are no pending demo requests in this technician’s
                specialty right now.
              </Text>
            </View>
          )}

          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionTitle}>Recent service requests</Text>
              <Text style={styles.sectionHint}>
                Assigned requests and available incoming demos
              </Text>
            </View>
          </View>
          {visibleRequests.length ? (
            visibleRequests.map((request) =>
              renderRequest(request, incomingRequests.some(({ id }) => id === request.id)),
            )
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No recent sample requests</Text>
              <Text style={styles.emptyText}>
                Assigned demo requests will appear here.
              </Text>
            </View>
          )}

          <View style={styles.quickLinks}>
            <Text style={styles.quickLinksTitle}>Quick navigation</Text>
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={styles.quickLink}
            >
              <Text style={styles.quickLinkText}>Return to welcome page to switch roles</Text>
              <Text style={styles.quickLinkArrow}>→</Text>
            </Pressable>
          </View>
          <Text style={styles.footer}>
            Technician and customer experiences are separate demos. No live
            service operations are available.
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
  border: '#E2E8F0',
  paleLavender: '#E8EAFE',
  paleTeal: '#E8F6F2',
  slate100: '#F1F5F9',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  amber: '#9A5B13',
  red: '#B42318',
} as const;

const baseStyles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    paddingBottom: 32,
    paddingHorizontal: 20,
  },
  container: {
    maxWidth: 760,
    paddingTop: 16,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 23,
  },
  backButton: {
    borderRadius: 9,
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  backButtonText: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '700',
  },
  roleBadge: {
    backgroundColor: colors.paleLavender,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  roleBadgeText: {
    color: colors.navy,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  eyebrow: {
    color: colors.teal,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: colors.navy,
    fontSize: 27,
    fontWeight: '800',
    marginTop: 5,
  },
  subtitle: {
    color: colors.slate600,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 5,
  },
  disclaimer: {
    backgroundColor: colors.paleLavender,
    borderRadius: 13,
    marginTop: 15,
    padding: 13,
  },
  disclaimerTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  disclaimerText: {
    color: colors.slate600,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 18,
  },
  technicianChoices: {
    gap: 8,
    paddingBottom: 2,
    paddingTop: 10,
  },
  technicianChoice: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    minWidth: 78,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  technicianChoiceSelected: {
    backgroundColor: colors.paleTeal,
    borderColor: colors.teal,
  },
  technicianChoiceInitials: {
    color: colors.slate600,
    fontSize: 12,
    fontWeight: '800',
  },
  technicianChoiceInitialsSelected: {
    color: colors.teal,
  },
  technicianChoiceName: {
    color: colors.slate600,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 3,
    maxWidth: 68,
  },
  technicianChoiceNameSelected: {
    color: colors.navy,
    fontWeight: '800',
  },
  profileCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 13,
    padding: 14,
  },
  profileTop: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.paleTeal,
    borderRadius: 27,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  avatarText: {
    color: colors.teal,
    fontSize: 17,
    fontWeight: '800',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 11,
  },
  profileName: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '800',
  },
  profileSpecialty: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  profileLocation: {
    color: colors.slate500,
    fontSize: 9,
    marginTop: 4,
  },
  demoPill: {
    backgroundColor: colors.paleLavender,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  demoPillText: {
    color: colors.navy,
    fontSize: 8,
    fontWeight: '800',
  },
  profileBottom: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 13,
    paddingTop: 12,
  },
  ratingBlock: {
    flex: 1,
  },
  ratingValue: {
    color: colors.amber,
    fontSize: 15,
    fontWeight: '800',
  },
  ratingLabel: {
    color: colors.slate500,
    fontSize: 9,
    marginTop: 3,
  },
  availability: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  availabilityCopy: {
    alignItems: 'flex-end',
    marginRight: 7,
  },
  availabilityTitle: {
    color: colors.slate500,
    fontSize: 9,
  },
  availabilityValue: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 3,
  },
  availabilityValueOff: {
    color: colors.slate500,
  },
  temporaryHint: {
    color: colors.slate500,
    fontSize: 9,
    marginTop: 7,
    textAlign: 'right',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginTop: 10,
  },
  statCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    flexBasis: '31%',
    flexGrow: 1,
    minWidth: 128,
    padding: 11,
  },
  statIcon: {
    alignItems: 'center',
    borderRadius: 9,
    height: 29,
    justifyContent: 'center',
    width: 29,
  },
  statIcon_teal: {
    backgroundColor: colors.paleTeal,
  },
  statIcon_blue: {
    backgroundColor: colors.paleLavender,
  },
  statIcon_green: {
    backgroundColor: '#DCFCE7',
  },
  statIcon_amber: {
    backgroundColor: '#FFF7ED',
  },
  statIconText: {
    fontSize: 14,
    fontWeight: '800',
  },
  statIconText_teal: {
    color: colors.teal,
  },
  statIconText_blue: {
    color: colors.navy,
  },
  statIconText_green: {
    color: '#166534',
  },
  statIconText_amber: {
    color: colors.amber,
  },
  statValue: {
    color: colors.navy,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 9,
  },
  statLabel: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 2,
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  sectionHint: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
  },
  countBadge: {
    alignItems: 'center',
    backgroundColor: colors.paleTeal,
    borderRadius: 999,
    height: 27,
    justifyContent: 'center',
    minWidth: 27,
    paddingHorizontal: 8,
  },
  countBadgeText: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '800',
  },
  requestCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 10,
    padding: 13,
  },
  requestTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  requestId: {
    color: colors.slate500,
    fontSize: 9,
    fontWeight: '700',
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  statusPending: {
    backgroundColor: '#FFF7ED',
  },
  statusAccepted: {
    backgroundColor: colors.paleTeal,
  },
  statusProgress: {
    backgroundColor: colors.paleLavender,
  },
  statusCompleted: {
    backgroundColor: '#DCFCE7',
  },
  statusCancelled: {
    backgroundColor: '#FEF2F2',
  },
  statusText: {
    color: colors.navy,
    fontSize: 9,
    fontWeight: '800',
  },
  requestTitle: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 19,
    marginTop: 8,
  },
  requestMetaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  requestCategory: {
    color: colors.teal,
    fontSize: 10,
    fontWeight: '700',
  },
  requestDate: {
    color: colors.slate500,
    fontSize: 9,
    marginTop: 3,
  },
  requestDetails: {
    backgroundColor: colors.slate100,
    borderRadius: 10,
    marginTop: 11,
    padding: 10,
  },
  detailLabel: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 5,
  },
  detailText: {
    color: colors.slate600,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 3,
  },
  requestActions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 12,
  },
  detailsButton: {
    backgroundColor: colors.slate100,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  detailsButtonText: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '700',
  },
  declineButton: {
    backgroundColor: '#FEF2F2',
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  declineButtonText: {
    color: colors.red,
    fontSize: 10,
    fontWeight: '700',
  },
  acceptButton: {
    backgroundColor: colors.teal,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  acceptButtonText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    marginTop: 10,
    padding: 18,
  },
  emptyTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyText: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
    textAlign: 'center',
  },
  quickLinks: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 17,
    paddingHorizontal: 13,
    paddingTop: 12,
  },
  quickLinksTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  quickLink: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 9,
    paddingVertical: 12,
  },
  quickLinkText: {
    color: colors.slate600,
    fontSize: 11,
    fontWeight: '600',
  },
  quickLinkArrow: {
    color: colors.teal,
    fontSize: 16,
    fontWeight: '800',
  },
  footer: {
    color: colors.slate500,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 12,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
