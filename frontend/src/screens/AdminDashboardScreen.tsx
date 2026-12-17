import { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import RoleSwitcherBar from '../components/RoleSwitcherBar';
import StatusPill from '../components/StatusPill';
import {
  DEMO_PLATFORM_COMMISSION_RATE,
  demoCustomers,
  type DemoCustomer,
  type DemoCustomerStatus,
  type DemoTransaction,
} from '../data/demoAdminData';
import type {
  DemoComplaint,
  DemoComplaintUpdate,
} from '../data/demoComplaints';
import {
  type DemoServiceRequest,
  type DemoServiceRequestStatus,
} from '../data/demoServiceRequests';
import {
  getDemoTechnicianForCategory,
  type DemoTechnician,
  type DemoTechnicianApprovalStatus,
} from '../data/demoTechnicians';
import type {
  RepairGuide,
  RepairGuideApprovalStatus,
} from '../data/repairGuides';
import { colors, radii, typography, type WorkspaceRole } from '../theme/tokens';
import AdminComplaintPaymentManagement from './AdminComplaintPaymentManagement';
import AdminRepairGuideManagement from './AdminRepairGuideManagement';

type AdminSection =
  | 'Overview'
  | 'Technicians'
  | 'Customers'
  | 'Requests'
  | 'Complaints & Payments'
  | 'Repair Guides';

type AdminDashboardScreenProps = {
  technicians: DemoTechnician[];
  requests: DemoServiceRequest[];
  transactions: DemoTransaction[];
  complaints: DemoComplaint[];
  guides: RepairGuide[];
  onBack: () => void;
  onSwitchRole?: (role: WorkspaceRole) => void;
  onUpdateRequest: (
    requestId: string,
    status: DemoServiceRequestStatus,
    technicianId: string | null,
  ) => void;
  onAddGuide: (guide: Omit<RepairGuide, 'id'>) => void;
  onUpdateGuide: (guide: RepairGuide) => void;
  onUpdateGuideApproval: (
    guideId: string,
    status: RepairGuideApprovalStatus,
  ) => void;
  onDeleteGuide: (guideId: string) => void;
  onUpdateComplaint: (
    complaintId: string,
    update: DemoComplaintUpdate,
  ) => void;
  onUpdateTechnicianApproval: (
    technicianId: string,
    status: DemoTechnicianApprovalStatus,
  ) => void;
};

const sectionItems: { key: AdminSection; icon: string; label: string }[] = [
  { key: 'Overview', icon: '📊', label: 'Overview' },
  { key: 'Technicians', icon: '🔧', label: 'Technicians' },
  { key: 'Customers', icon: '👥', label: 'Customers' },
  { key: 'Requests', icon: '📋', label: 'Requests' },
  { key: 'Complaints & Payments', icon: '💳', label: 'Complaints & Pay' },
  { key: 'Repair Guides', icon: '📘', label: 'Repair Guides' },
];

const requestStatuses: DemoServiceRequestStatus[] = [
  'Pending',
  'Accepted',
  'In Progress',
  'Completed',
  'Cancelled',
];
const requestFilters = ['All', ...requestStatuses] as const;

function formatAmount(amount: number) {
  return `ETB ${amount.toFixed(2)}`;
}

function matchesSearch(query: string, values: (string | undefined)[]) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return (
    normalizedQuery === '' ||
    values.some((value) =>
      value?.toLocaleLowerCase().includes(normalizedQuery),
    )
  );
}

function FilterChips({
  values,
  selected,
  onSelect,
  counts,
}: {
  values: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
  counts?: Record<string, number>;
}) {
  return (
    <View style={styles.filterList}>
      {values.map((value) => {
        const isSelected = selected === value;
        const count = counts?.[value];
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            key={value}
            onPress={() => onSelect(value)}
            style={({ pressed }) => [
              styles.filterChip,
              isSelected && styles.filterChipSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                isSelected && styles.filterChipTextSelected,
              ]}
            >
              {value}
              {typeof count === 'number' ? ` (${count})` : ''}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function StatCard({
  label,
  value,
  hint,
  accentColor,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accentColor: string;
}) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statAccent, { backgroundColor: accentColor }]} />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      {hint && <Text style={styles.statHint}>{hint}</Text>}
    </View>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>🔍</Text>
      <Text style={styles.emptyStateTitle}>No matching records</Text>
      <Text style={styles.emptyStateText}>{message}</Text>
    </View>
  );
}

export default function AdminDashboardScreen({
  technicians,
  requests,
  transactions,
  complaints,
  guides,
  onBack,
  onSwitchRole,
  onUpdateRequest,
  onAddGuide,
  onUpdateGuide,
  onUpdateGuideApproval,
  onDeleteGuide,
  onUpdateComplaint,
  onUpdateTechnicianApproval,
}: AdminDashboardScreenProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>('Overview');
  const [search, setSearch] = useState('');
  const [customers, setCustomers] = useState(demoCustomers);
  const [technicianFilter, setTechnicianFilter] = useState('All');
  const [customerFilter, setCustomerFilter] = useState('All');
  const [requestFilter, setRequestFilter] = useState('All');
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(
    null,
  );
  const [feedback, setFeedback] = useState('');
  const { width } = useWindowDimensions();
  const isWide = width >= 960;

  const approvedTechnicianCount = technicians.filter(
    ({ approvalStatus }) => approvalStatus === 'Approved',
  ).length;
  const pendingApprovalCount = technicians.filter(
    ({ approvalStatus }) => approvalStatus === 'Pending',
  ).length;
  const pendingRequestCount = requests.filter(
    ({ status }) => status === 'Pending',
  ).length;
  const openComplaintCount = complaints.filter(
    ({ status }) => status === 'Pending' || status === 'Under Review',
  ).length;
  const pendingGuideCount = guides.filter(
    ({ approvalStatus }) => approvalStatus === 'Pending',
  ).length;

  const demoTransactionValue = transactions
    .filter(({ paymentStatus }) => paymentStatus === 'Simulated success')
    .reduce((sum, { serviceAmount }) => sum + serviceAmount, 0);
  const demoCommission = demoTransactionValue * DEMO_PLATFORM_COMMISSION_RATE;

  const sectionBadges: Partial<Record<AdminSection, number>> = {
    Technicians: pendingApprovalCount,
    Requests: pendingRequestCount,
    'Complaints & Payments': openComplaintCount,
    'Repair Guides': pendingGuideCount,
  };

  const filteredTechnicians = useMemo(
    () =>
      technicians.filter((technician) => {
        const statusMatches =
          technicianFilter === 'All' ||
          technician.approvalStatus === technicianFilter;
        return (
          statusMatches &&
          matchesSearch(search, [
            technician.fullName,
            technician.specialty,
            technician.location,
            technician.approvalStatus,
          ])
        );
      }),
    [search, technicianFilter, technicians],
  );

  const filteredCustomers = useMemo(
    () =>
      customers.filter(
        (customer) =>
          (customerFilter === 'All' || customer.status === customerFilter) &&
          matchesSearch(search, [
            customer.fullName,
            customer.email,
            customer.location,
            customer.status,
          ]),
      ),
    [customerFilter, customers, search],
  );

  const filteredRequests = useMemo(
    () =>
      requests.filter(
        (request) =>
          (requestFilter === 'All' || request.status === requestFilter) &&
          matchesSearch(search, [
            request.id,
            request.problemTitle,
            request.category,
            technicians.find(({ id }) => id === request.technicianId)?.fullName,
          ]),
      ),
    [requestFilter, requests, search, technicians],
  );

  const technicianCounts = useMemo(
    () => ({
      All: technicians.length,
      Approved: approvedTechnicianCount,
      Pending: pendingApprovalCount,
      Rejected: technicians.filter(
        ({ approvalStatus }) => approvalStatus === 'Rejected',
      ).length,
    }),
    [approvedTechnicianCount, pendingApprovalCount, technicians],
  );

  const customerCounts = useMemo(
    () => ({
      All: customers.length,
      Active: customers.filter(({ status }) => status === 'Active').length,
      Inactive: customers.filter(({ status }) => status === 'Inactive').length,
    }),
    [customers],
  );

  const requestCounts = useMemo(() => {
    const counts: Record<string, number> = { All: requests.length };
    for (const status of requestStatuses) {
      counts[status] = requests.filter((r) => r.status === status).length;
    }
    return counts;
  }, [requests]);

  const updateTechnicianApproval = (
    technicianId: string,
    status: DemoTechnicianApprovalStatus,
    technicianName: string,
  ) => {
    onUpdateTechnicianApproval(technicianId, status);
    setFeedback(
      `${technicianName} marked as ${status} (temporary session demo state).`,
    );
  };

  const toggleCustomerStatus = (customer: DemoCustomer) => {
    const nextStatus: DemoCustomerStatus =
      customer.status === 'Active' ? 'Inactive' : 'Active';
    setCustomers((current) =>
      current.map((item) =>
        item.id === customer.id ? { ...item, status: nextStatus } : item,
      ),
    );
    setFeedback(
      `${customer.fullName} is now marked ${nextStatus} in this session.`,
    );
  };

  const updateRequestStatus = (
    request: DemoServiceRequest,
    status: DemoServiceRequestStatus,
  ) => {
    const assignedTechnician = technicians.find(
      ({ id }) => id === request.technicianId,
    );
    const technicianId =
      status === 'Accepted' && !assignedTechnician
        ? getDemoTechnicianForCategory(
            request.category,
            technicians.filter(
              ({ approvalStatus }) => approvalStatus === 'Approved',
            ),
          )?.id ?? request.technicianId
        : request.technicianId;

    onUpdateRequest(request.id, status, technicianId);
    setFeedback(`${request.id} updated to ${status} (demo session state).`);
  };

  const openSection = (section: AdminSection, presetFilter?: string) => {
    setActiveSection(section);
    setSearch('');
    setFeedback('');
    if (section === 'Technicians' && presetFilter) {
      setTechnicianFilter(presetFilter);
    } else if (section === 'Requests' && presetFilter) {
      setRequestFilter(presetFilter);
    }
  };

  const renderSearchBar = (placeholder: string, accessibilityLabel: string) => (
    <View style={styles.searchBox}>
      <Text style={styles.searchIcon}>🔍</Text>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        onChangeText={setSearch}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={styles.searchInput}
        value={search}
      />
      {search.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
          onPress={() => setSearch('')}
          style={styles.clearSearchButton}
        >
          <Text style={styles.clearSearchText}>×</Text>
        </Pressable>
      )}
    </View>
  );

  const renderTechnicianList = () =>
    filteredTechnicians.length ? (
      filteredTechnicians.map((technician) => {
        const isApproved = technician.approvalStatus === 'Approved';
        const isRejected = technician.approvalStatus === 'Rejected';

        return (
          <View key={technician.id} style={styles.recordCard}>
            <View style={styles.recordHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{technician.initials}</Text>
              </View>
              <View style={styles.recordInfo}>
                <Text style={styles.recordTitle}>{technician.fullName}</Text>
                <Text style={styles.recordSubtitle}>
                  {technician.specialty}
                </Text>
              </View>
              <StatusPill label={technician.approvalStatus} />
            </View>

            <View style={styles.metaRow}>
              <Text style={styles.recordMeta}>📍 {technician.location}</Text>
              <Text style={styles.recordMeta}>
                ★ {technician.rating} rating · {technician.completedJobs} sample
                jobs
              </Text>
            </View>

            <View style={styles.actionRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isApproved }}
                disabled={isApproved}
                onPress={() =>
                  updateTechnicianApproval(
                    technician.id,
                    'Approved',
                    technician.fullName,
                  )
                }
                style={({ pressed }) => [
                  styles.approveButton,
                  isApproved && styles.actionDisabled,
                  pressed && !isApproved && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.approveButtonText,
                    isApproved && styles.actionDisabledText,
                  ]}
                >
                  {isApproved ? '✓ Approved' : 'Approve'}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isRejected }}
                disabled={isRejected}
                onPress={() =>
                  updateTechnicianApproval(
                    technician.id,
                    'Rejected',
                    technician.fullName,
                  )
                }
                style={({ pressed }) => [
                  styles.rejectButton,
                  isRejected && styles.actionDisabled,
                  pressed && !isRejected && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.rejectButtonText,
                    isRejected && styles.actionDisabledText,
                  ]}
                >
                  {isRejected ? '✕ Rejected' : 'Reject'}
                </Text>
              </Pressable>
            </View>
          </View>
        );
      })
    ) : (
      <EmptyState message="Try a different search or verification filter." />
    );

  const renderCustomerList = () =>
    filteredCustomers.length ? (
      filteredCustomers.map((customer) => (
        <View key={customer.id} style={styles.recordCard}>
          <View style={styles.recordHeader}>
            <View style={[styles.avatar, styles.customerAvatar]}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {customer.fullName
                  .split(' ')
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join('')}
              </Text>
            </View>
            <View style={styles.recordInfo}>
              <Text style={styles.recordTitle}>{customer.fullName}</Text>
              <Text style={styles.recordSubtitle}>{customer.email}</Text>
            </View>
            <StatusPill label={customer.status} />
          </View>
          <Text style={styles.recordMeta}>📍 {customer.location}</Text>
          <View style={styles.actionRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => toggleCustomerStatus(customer)}
              style={({ pressed }) => [
                styles.detailsAction,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.detailsActionText}>
                Set {customer.status === 'Active' ? 'Inactive' : 'Active'}
              </Text>
            </Pressable>
          </View>
        </View>
      ))
    ) : (
      <EmptyState message="Try a different search or account-status filter." />
    );

  const renderRequestList = () =>
    filteredRequests.length ? (
      filteredRequests.map((request) => {
        const assignedTechnician = technicians.find(
          ({ id }) => id === request.technicianId,
        );
        const isExpanded = expandedRequestId === request.id;

        return (
          <View key={request.id} style={styles.recordCard}>
            <View style={styles.requestHeader}>
              <View style={styles.recordInfo}>
                <Text style={styles.recordEyebrow}>{request.id}</Text>
                <Text style={styles.recordTitle}>{request.problemTitle}</Text>
                <Text style={styles.recordSubtitle}>{request.category}</Text>
              </View>
              <StatusPill label={request.status} />
            </View>

            <View style={styles.metaRow}>
              <Text style={styles.recordMeta}>
                🔧 Technician: {assignedTechnician?.fullName ?? 'Unassigned'}
              </Text>
              <Text style={styles.recordMeta}>
                📅 Preferred: {request.preferredServiceDate}
              </Text>
            </View>

            {isExpanded && (
              <View style={styles.detailsPanel}>
                <Text style={styles.detailsPanelHeading}>Request details</Text>
                <Text style={styles.detailBody}>{request.description}</Text>
                <Text style={styles.recordMeta}>
                  Requested: {request.requestDate} · Service area:{' '}
                  {request.location || 'Not provided'}
                </Text>
              </View>
            )}

            <View style={styles.actionRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setExpandedRequestId(isExpanded ? null : request.id)
                }
                style={({ pressed }) => [
                  styles.detailsAction,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.detailsActionText}>
                  {isExpanded ? 'Hide details' : 'View details'}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.statusChangeLabel}>Update demo status</Text>
            <View style={styles.statusOptions}>
              {requestStatuses.map((status) => {
                const isSelected = status === request.status;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    key={status}
                    onPress={() => updateRequestStatus(request, status)}
                    style={({ pressed }) => [
                      styles.statusOption,
                      isSelected && styles.statusOptionSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusOptionText,
                        isSelected && styles.statusOptionTextSelected,
                      ]}
                    >
                      {status}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })
    ) : (
      <EmptyState message="Try another search or request-status filter." />
    );

  const navigationList = (
    <View style={isWide ? styles.sidebar : styles.mobileTabsWrap}>
      {isWide && (
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarEyebrow}>ADMIN CONSOLE</Text>
          <Text style={styles.sidebarTitle}>Platform Control</Text>
        </View>
      )}
      <ScrollView
        horizontal={!isWide}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={
          isWide ? styles.sidebarNav : styles.mobileTabsRow
        }
      >
        {sectionItems.map((item) => {
          const isSelected = activeSection === item.key;
          const badgeCount = sectionBadges[item.key] ?? 0;

          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              onPress={() => openSection(item.key)}
              style={({ pressed }) => [
                isWide ? styles.sidebarItem : styles.mobileTab,
                isSelected &&
                  (isWide
                    ? styles.sidebarItemSelected
                    : styles.mobileTabSelected),
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.navItemLeft}>
                <Text style={styles.navIcon}>{item.icon}</Text>
                <Text
                  style={[
                    styles.navLabel,
                    isSelected && styles.navLabelSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </View>
              {badgeCount > 0 && (
                <View
                  style={[
                    styles.attentionBadge,
                    isSelected && styles.attentionBadgeSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.attentionBadgeText,
                      isSelected && styles.attentionBadgeTextSelected,
                    ]}
                  >
                    {badgeCount}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  const attentionQueue = [
    {
      title: 'Technician approvals',
      count: pendingApprovalCount,
      description:
        pendingApprovalCount > 0
          ? `${pendingApprovalCount} technician profile(s) awaiting review`
          : 'All sample technician profiles reviewed',
      actionLabel: 'Review technicians →',
      tone: pendingApprovalCount > 0 ? colors.amberText : colors.greenText,
      bg: pendingApprovalCount > 0 ? colors.amberBg : colors.greenBg,
      onPress: () =>
        openSection('Technicians', pendingApprovalCount > 0 ? 'Pending' : 'All'),
    },
    {
      title: 'Pending service requests',
      count: pendingRequestCount,
      description:
        pendingRequestCount > 0
          ? `${pendingRequestCount} request(s) waiting for technician assignment`
          : 'No pending service requests',
      actionLabel: 'Open requests →',
      tone: pendingRequestCount > 0 ? colors.primary : colors.greenText,
      bg: pendingRequestCount > 0 ? colors.primarySoft : colors.greenBg,
      onPress: () =>
        openSection('Requests', pendingRequestCount > 0 ? 'Pending' : 'All'),
    },
    {
      title: 'Open complaints',
      count: openComplaintCount,
      description:
        openComplaintCount > 0
          ? `${openComplaintCount} complaint(s) pending or under review`
          : 'No open complaints in this session',
      actionLabel: 'Manage complaints →',
      tone: openComplaintCount > 0 ? colors.redText : colors.greenText,
      bg: openComplaintCount > 0 ? colors.redBg : colors.greenBg,
      onPress: () => openSection('Complaints & Payments'),
    },
    {
      title: 'Repair guide reviews',
      count: pendingGuideCount,
      description:
        pendingGuideCount > 0
          ? `${pendingGuideCount} repair guide(s) pending approval`
          : 'All current repair guides reviewed',
      actionLabel: 'Manage guides →',
      tone: pendingGuideCount > 0 ? colors.indigo : colors.greenText,
      bg: pendingGuideCount > 0 ? colors.indigoSoft : colors.greenBg,
      onPress: () => openSection('Repair Guides'),
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <RoleSwitcherBar
        currentRole="admin"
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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>ADMIN WORKSPACE · GOVERNANCE</Text>
              <Text style={styles.title}>Admin Dashboard</Text>
              <Text style={styles.subtitle}>
                Monitor service operations, approve technicians, and manage
                guides & complaints.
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

          <View style={isWide ? styles.desktopShell : styles.mobileShell}>
            {navigationList}

            <View style={styles.mainContent}>
              {activeSection === 'Overview' ? (
                <>
                  <Text style={styles.sectionHeading}>Platform KPIs</Text>
                  <View style={styles.statsGrid}>
                    <StatCard
                      accentColor={colors.teal}
                      label="Approved Technicians"
                      value={`${approvedTechnicianCount} / ${technicians.length}`}
                      hint={`${pendingApprovalCount} pending review`}
                    />
                    <StatCard
                      accentColor={colors.primary}
                      label="Total Requests"
                      value={requests.length}
                      hint={`${requests.filter(({ status }) => status === 'Completed').length} completed · ${pendingRequestCount} pending`}
                    />
                    <StatCard
                      accentColor={colors.amberText}
                      label="Open Complaints"
                      value={openComplaintCount}
                      hint={`${complaints.length} total demo records`}
                    />
                    <StatCard
                      accentColor={colors.indigo}
                      label="Demo Revenue (2% fee)"
                      value={formatAmount(demoTransactionValue)}
                      hint={`Commission: ${formatAmount(demoCommission)}`}
                    />
                  </View>

                  <Text style={styles.sectionHeading}>Needs Your Attention</Text>
                  <Text style={styles.sectionSubheading}>
                    Prioritized queues requiring admin review or action
                  </Text>
                  <View style={styles.attentionGrid}>
                    {attentionQueue.map((item) => (
                      <Pressable
                        key={item.title}
                        accessibilityRole="button"
                        onPress={item.onPress}
                        style={({ pressed }) => [
                          styles.attentionCard,
                          pressed && styles.pressed,
                        ]}
                      >
                        <View style={styles.attentionTop}>
                          <Text style={styles.attentionTitle}>{item.title}</Text>
                          <View
                            style={[
                              styles.attentionCountPill,
                              { backgroundColor: item.bg },
                            ]}
                          >
                            <Text
                              style={[
                                styles.attentionCountText,
                                { color: item.tone },
                              ]}
                            >
                              {item.count}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.attentionDescription}>
                          {item.description}
                        </Text>
                        <Text style={styles.attentionAction}>
                          {item.actionLabel}
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  <View style={styles.commissionNotice}>
                    <Text style={styles.commissionNoticeTitle}>
                      Demo Financial & Data Notice
                    </Text>
                    <Text style={styles.commissionNoticeText}>
                      All figures, accounts, and approvals are simulated in-memory
                      for this session. No real payments or notifications are
                      sent.
                    </Text>
                  </View>
                </>
              ) : activeSection === 'Repair Guides' ? (
                <AdminRepairGuideManagement
                  guides={guides}
                  onAddGuide={onAddGuide}
                  onUpdateGuide={onUpdateGuide}
                  onUpdateGuideApproval={onUpdateGuideApproval}
                  onDeleteGuide={onDeleteGuide}
                />
              ) : activeSection === 'Complaints & Payments' ? (
                <AdminComplaintPaymentManagement
                  complaints={complaints}
                  requests={requests}
                  transactions={transactions}
                  onUpdateComplaint={onUpdateComplaint}
                />
              ) : (
                <>
                  <Text style={styles.sectionHeading}>
                    {activeSection} Management
                  </Text>
                  {activeSection === 'Technicians'
                    ? renderSearchBar(
                        'Search name, specialty, or location...',
                        'Search technicians',
                      )
                    : renderSearchBar(
                        `Search ${activeSection.toLowerCase()}...`,
                        `Search ${activeSection.toLowerCase()}`,
                      )}

                  {activeSection === 'Technicians' && (
                    <FilterChips
                      values={['All', 'Approved', 'Pending', 'Rejected']}
                      selected={technicianFilter}
                      onSelect={setTechnicianFilter}
                      counts={technicianCounts}
                    />
                  )}
                  {activeSection === 'Customers' && (
                    <FilterChips
                      values={['All', 'Active', 'Inactive']}
                      selected={customerFilter}
                      onSelect={setCustomerFilter}
                      counts={customerCounts}
                    />
                  )}
                  {activeSection === 'Requests' && (
                    <FilterChips
                      values={requestFilters}
                      selected={requestFilter}
                      onSelect={setRequestFilter}
                      counts={requestCounts}
                    />
                  )}

                  {feedback !== '' && (
                    <View
                      accessibilityLiveRegion="polite"
                      style={styles.feedback}
                    >
                      <Text style={styles.feedbackText}>{feedback}</Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Dismiss feedback"
                        onPress={() => setFeedback('')}
                        hitSlop={8}
                      >
                        <Text style={styles.feedbackDismiss}>✕</Text>
                      </Pressable>
                    </View>
                  )}

                  {activeSection === 'Technicians' && renderTechnicianList()}
                  {activeSection === 'Customers' && renderCustomerList()}
                  {activeSection === 'Requests' && renderRequestList()}
                </>
              )}
            </View>
          </View>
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
    paddingBottom: 40,
    paddingHorizontal: 18,
  },
  container: {
    maxWidth: 1180,
    paddingTop: 18,
    width: '100%',
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  eyebrow: {
    color: colors.indigo,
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
  desktopShell: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 24,
  },
  mobileShell: {
    flexDirection: 'column',
    gap: 16,
  },
  sidebar: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 12,
    width: 248,
  },
  sidebarHeader: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    marginBottom: 8,
    paddingBottom: 10,
    paddingHorizontal: 8,
  },
  sidebarEyebrow: {
    color: colors.indigo,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  sidebarTitle: {
    color: colors.navy,
    fontSize: typography.subtitle,
    fontWeight: '800',
    marginTop: 2,
  },
  sidebarNav: {
    gap: 4,
  },
  sidebarItem: {
    alignItems: 'center',
    borderRadius: radii.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sidebarItemSelected: {
    backgroundColor: colors.indigoSoft,
  },
  mobileTabsWrap: {
    width: '100%',
  },
  mobileTabsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  mobileTab: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
  },
  mobileTabSelected: {
    backgroundColor: colors.indigoSoft,
    borderColor: colors.indigo,
  },
  navItemLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  navIcon: {
    fontSize: 15,
  },
  navLabel: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    fontWeight: '600',
  },
  navLabelSelected: {
    color: colors.indigo,
    fontWeight: '800',
  },
  attentionBadge: {
    alignItems: 'center',
    backgroundColor: colors.amberBg,
    borderRadius: radii.pill,
    justifyContent: 'center',
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  attentionBadgeSelected: {
    backgroundColor: colors.indigo,
  },
  attentionBadgeText: {
    color: colors.amberText,
    fontSize: 11,
    fontWeight: '800',
  },
  attentionBadgeTextSelected: {
    color: colors.white,
  },
  mainContent: {
    flex: 1,
    width: '100%',
  },
  sectionHeading: {
    color: colors.navy,
    fontSize: typography.sectionTitle,
    fontWeight: '800',
    marginBottom: 4,
  },
  sectionSubheading: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
    marginTop: 8,
  },
  statCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexBasis: '22%',
    flexGrow: 1,
    minWidth: 185,
    overflow: 'hidden',
    padding: 16,
  },
  statAccent: {
    height: 4,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  statValue: {
    color: colors.navy,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 8,
  },
  statHint: {
    color: colors.textMuted,
    fontSize: typography.caption,
    marginTop: 4,
  },
  attentionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  attentionCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexBasis: '48%',
    flexGrow: 1,
    minWidth: 250,
    padding: 16,
  },
  attentionTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  attentionTitle: {
    color: colors.navy,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
  attentionCountPill: {
    borderRadius: radii.pill,
    minWidth: 28,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: 'center',
  },
  attentionCountText: {
    fontSize: typography.bodySmall,
    fontWeight: '800',
  },
  attentionDescription: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    marginTop: 8,
  },
  attentionAction: {
    color: colors.indigo,
    fontSize: typography.bodySmall,
    fontWeight: '700',
    marginTop: 12,
  },
  commissionNotice: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    marginTop: 20,
    padding: 14,
  },
  commissionNoticeTitle: {
    color: colors.navy,
    fontSize: typography.bodySmall,
    fontWeight: '800',
  },
  commissionNoticeText: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    lineHeight: 18,
    marginTop: 4,
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    height: 48,
    marginTop: 10,
    paddingHorizontal: 14,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: typography.body,
    height: '100%',
  },
  clearSearchButton: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  clearSearchText: {
    color: colors.textSecondary,
    fontSize: 22,
  },
  filterList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  filterChip: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  filterChipSelected: {
    backgroundColor: colors.indigoSoft,
    borderColor: colors.indigo,
  },
  filterChipText: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  filterChipTextSelected: {
    color: colors.indigo,
    fontWeight: '800',
  },
  feedback: {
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
  feedbackText: {
    color: colors.white,
    flex: 1,
    fontSize: typography.bodySmall,
    fontWeight: '600',
  },
  feedbackDismiss: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
    paddingHorizontal: 4,
  },
  recordCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    marginTop: 12,
    padding: 16,
  },
  recordHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  requestHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.tealSoft,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  customerAvatar: {
    backgroundColor: colors.primarySoft,
  },
  avatarText: {
    color: colors.teal,
    fontSize: 15,
    fontWeight: '800',
  },
  recordInfo: {
    flex: 1,
  },
  recordEyebrow: {
    color: colors.textMuted,
    fontSize: typography.caption,
    fontWeight: '700',
    marginBottom: 2,
  },
  recordTitle: {
    color: colors.navy,
    fontSize: typography.cardTitle,
    fontWeight: '800',
  },
  recordSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 10,
  },
  recordMeta: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    marginTop: 6,
  },
  detailsPanel: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radii.md,
    marginTop: 12,
    padding: 12,
  },
  detailsPanelHeading: {
    color: colors.navy,
    fontSize: typography.caption,
    fontWeight: '800',
    marginBottom: 4,
  },
  detailBody: {
    color: colors.text,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  approveButton: {
    alignItems: 'center',
    backgroundColor: colors.greenBg,
    borderColor: colors.greenBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 14,
  },
  approveButtonText: {
    color: colors.greenText,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  rejectButton: {
    alignItems: 'center',
    backgroundColor: colors.redBg,
    borderColor: colors.redBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 14,
  },
  rejectButtonText: {
    color: colors.redText,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  actionDisabled: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.border,
    opacity: 0.75,
  },
  actionDisabledText: {
    color: colors.textMuted,
  },
  detailsAction: {
    alignItems: 'center',
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radii.md,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 14,
  },
  detailsActionText: {
    color: colors.navy,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  statusChangeLabel: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: '700',
    marginTop: 14,
    marginBottom: 8,
  },
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusOption: {
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 38,
    paddingHorizontal: 12,
  },
  statusOptionSelected: {
    backgroundColor: colors.indigoSoft,
    borderColor: colors.indigo,
  },
  statusOptionText: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: '600',
  },
  statusOptionTextSelected: {
    color: colors.indigo,
    fontWeight: '800',
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    marginTop: 12,
    padding: 28,
  },
  emptyIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  emptyStateTitle: {
    color: colors.navy,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
  emptyStateText: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    marginTop: 4,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
