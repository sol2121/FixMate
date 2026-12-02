import { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  demoCustomers,
  demoTransactions,
  type DemoCustomer,
  type DemoCustomerStatus,
} from '../data/demoAdminData';
import {
  type DemoServiceRequest,
  type DemoServiceRequestStatus,
} from '../data/demoServiceRequests';
import { demoTechnicians } from '../data/demoTechnicians';

type AdminSection =
  | 'Overview'
  | 'Technicians'
  | 'Customers'
  | 'Requests'
  | 'Payments';
type VerificationStatus =
  | 'Verified (demo)'
  | 'Pending verification'
  | 'Rejected (demo)';
type AdminDashboardScreenProps = {
  requests: DemoServiceRequest[];
  onBack: () => void;
  onUpdateRequest: (
    requestId: string,
    status: DemoServiceRequestStatus,
    technicianId: string | null,
  ) => void;
};

const sections: AdminSection[] = [
  'Overview',
  'Technicians',
  'Customers',
  'Requests',
  'Payments',
];
const requestStatuses: DemoServiceRequestStatus[] = [
  'Pending',
  'Accepted',
  'In Progress',
  'Completed',
  'Cancelled',
];
const requestFilters = ['All', ...requestStatuses] as const;
const transactionFilters = [
  'All',
  'Simulated success',
  'Not processed',
  'Simulated cancellation',
] as const;

const initialVerificationStatuses = Object.fromEntries(
  demoTechnicians.map((technician, index) => [
    technician.id,
    index < 2 ? 'Verified (demo)' : 'Pending verification',
  ]),
) as Record<string, VerificationStatus>;

function formatAmount(amount: number) {
  return `ETB ${amount.toFixed(2)}`;
}

function matchesSearch(query: string, values: Array<string | undefined>) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return (
    normalizedQuery === '' ||
    values.some((value) =>
      value?.toLocaleLowerCase().includes(normalizedQuery),
    )
  );
}

function SectionButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.sectionButton, selected && styles.sectionButtonSelected]}
    >
      <Text
        style={[
          styles.sectionButtonText,
          selected && styles.sectionButtonTextSelected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function FilterChips({
  values,
  selected,
  onSelect,
}: {
  values: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterList}
    >
      {values.map((value) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: selected === value }}
          key={value}
          onPress={() => onSelect(value)}
          style={[
            styles.filterChip,
            selected === value && styles.filterChipSelected,
          ]}
        >
          <Text
            style={[
              styles.filterChipText,
              selected === value && styles.filterChipTextSelected,
            ]}
          >
            {value}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function StatCard({
  label,
  value,
  hint,
  accent = 'teal',
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: 'teal' | 'navy' | 'amber' | 'green';
}) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statAccent, styles[`statAccent_${accent}`]]} />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      {hint && <Text style={styles.statHint}>{hint}</Text>}
    </View>
  );
}

function StatusBadge({ label }: { label: string }) {
  const style = label.includes('Verified') || label === 'Completed' || label === 'Active' || label === 'Simulated success'
    ? styles.badgePositive
    : label.includes('Pending') || label === 'Pending' || label === 'Not processed'
      ? styles.badgePending
      : label.includes('Rejected') || label === 'Cancelled' || label === 'Inactive' || label === 'Simulated cancellation'
        ? styles.badgeNegative
        : styles.badgeNeutral;

  return (
    <View style={[styles.statusBadge, style]}>
      <Text style={styles.statusBadgeText}>{label}</Text>
    </View>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>No matching demo records</Text>
      <Text style={styles.emptyStateText}>{message}</Text>
    </View>
  );
}

export default function AdminDashboardScreen({
  requests,
  onBack,
  onUpdateRequest,
}: AdminDashboardScreenProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>('Overview');
  const [search, setSearch] = useState('');
  const [verificationStatuses, setVerificationStatuses] =
    useState(initialVerificationStatuses);
  const [customers, setCustomers] = useState(demoCustomers);
  const [technicianFilter, setTechnicianFilter] = useState('All');
  const [customerFilter, setCustomerFilter] = useState('All');
  const [requestFilter, setRequestFilter] = useState('All');
  const [transactionFilter, setTransactionFilter] = useState('All');
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(
    null,
  );
  const [feedback, setFeedback] = useState('');

  const technicianStatuses = demoTechnicians.map((technician) => ({
    technician,
    status:
      verificationStatuses[technician.id] ?? 'Pending verification',
  }));
  const verifiedTechnicianCount = technicianStatuses.filter(
    ({ status }) => status === 'Verified (demo)',
  ).length;
  const pendingVerificationCount = technicianStatuses.filter(
    ({ status }) => status === 'Pending verification',
  ).length;
  const simulatedTransactions = demoTransactions.map((transaction) => ({
    ...transaction,
    request: requests.find(({ id }) => id === transaction.requestId),
  }));
  const demoTransactionValue = demoTransactions
    .filter(({ paymentStatus }) => paymentStatus === 'Simulated success')
    .reduce((sum, { serviceAmount }) => sum + serviceAmount, 0);
  const demoCommission = demoTransactionValue * 0.02;

  const filteredTechnicians = useMemo(
    () =>
      technicianStatuses.filter(({ technician, status }) => {
        const statusMatches =
          technicianFilter === 'All' ||
          (technicianFilter === 'Verified' &&
            status === 'Verified (demo)') ||
          (technicianFilter === 'Pending' &&
            status === 'Pending verification') ||
          (technicianFilter === 'Rejected' &&
            status === 'Rejected (demo)');
        return (
          statusMatches &&
          matchesSearch(search, [
            technician.fullName,
            technician.specialty,
            technician.location,
            status,
          ])
        );
      }),
    [search, technicianFilter, verificationStatuses],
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
            demoTechnicians.find(({ id }) => id === request.technicianId)
              ?.fullName,
            request.status,
          ]),
      ),
    [requestFilter, requests, search],
  );

  const filteredTransactions = useMemo(
    () =>
      simulatedTransactions.filter(
        ({ id, requestId, paymentStatus, request }) =>
          (transactionFilter === 'All' ||
            paymentStatus === transactionFilter) &&
          matchesSearch(search, [
            id,
            requestId,
            paymentStatus,
            request?.problemTitle,
            request?.category,
          ]),
      ),
    [search, simulatedTransactions, transactionFilter],
  );

  const updateVerification = (
    technicianId: string,
    status: VerificationStatus,
    technicianName: string,
  ) => {
    setVerificationStatuses((current) => ({
      ...current,
      [technicianId]: status,
    }));
    setFeedback(
      `${technicianName}: ${status}. This is a temporary demo state, not real verification.`,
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
      `${customer.fullName} is now marked ${nextStatus.toLowerCase()} in this demo only.`,
    );
  };

  const updateRequestStatus = (
    request: DemoServiceRequest,
    status: DemoServiceRequestStatus,
  ) => {
    onUpdateRequest(request.id, status, request.technicianId);
    setFeedback(
      `${request.id} status changed to ${status} in temporary demo state only.`,
    );
  };

  const openSection = (section: AdminSection) => {
    setActiveSection(section);
    setSearch('');
    setFeedback('');
  };

  const renderTechnicianList = () =>
    filteredTechnicians.length ? (
        filteredTechnicians.map(({ technician, status }) => (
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
              <StatusBadge label={status} />
            </View>
            <Text style={styles.recordMeta}>{technician.location}</Text>
            <Text style={styles.recordMeta}>
              ★ {technician.rating} fictional rating ·{' '}
              {technician.completedJobs} sample jobs
            </Text>
            <View style={styles.actionRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  updateVerification(
                    technician.id,
                    'Verified (demo)',
                    technician.fullName,
                  )
                }
                style={styles.approveButton}
              >
                <Text style={styles.approveButtonText}>Approve demo</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  updateVerification(
                    technician.id,
                    'Rejected (demo)',
                    technician.fullName,
                  )
                }
                style={styles.rejectButton}
              >
                <Text style={styles.rejectButtonText}>Reject demo</Text>
              </Pressable>
            </View>
            <Text style={styles.cardDisclaimer}>
              Actions do not verify or remove a real technician.
            </Text>
          </View>
        ))
      ) : (
        <EmptyState message="Try a different search or verification filter." />
      );

  const renderCustomerList = () =>
    filteredCustomers.length ? (
      filteredCustomers.map((customer) => (
        <View key={customer.id} style={styles.recordCard}>
          <View style={styles.recordHeader}>
            <View style={[styles.avatar, styles.customerAvatar]}>
              <Text style={styles.avatarText}>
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
            <StatusBadge label={customer.status} />
          </View>
          <Text style={styles.recordMeta}>{customer.location}</Text>
          <View style={styles.actionRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => toggleCustomerStatus(customer)}
              style={styles.detailsAction}
            >
              <Text style={styles.detailsActionText}>
                Mark {customer.status === 'Active' ? 'inactive' : 'active'}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.cardDisclaimer}>
            Fictional account example · status change is not persisted.
          </Text>
        </View>
      ))
    ) : (
      <EmptyState message="Try a different search or account-status filter." />
    );

  const renderRequestList = () =>
    filteredRequests.length ? (
      filteredRequests.map((request) => {
        const assignedTechnician = demoTechnicians.find(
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
              <StatusBadge label={request.status} />
            </View>
            <Text style={styles.recordMeta}>
              Technician: {assignedTechnician?.fullName ?? 'Unassigned'}
            </Text>
            {isExpanded && (
              <View style={styles.detailsPanel}>
                <Text style={styles.detailsPanelHeading}>
                  Fictional request details
                </Text>
                <Text style={styles.recordMeta}>
                  {request.description}
                </Text>
                <Text style={styles.recordMeta}>
                  Requested: {request.requestDate} · Preferred:{' '}
                  {request.preferredServiceDate}
                </Text>
                <Text style={styles.recordMeta}>
                  Service area: {request.location || 'Not provided'}
                </Text>
              </View>
            )}
            <View style={styles.actionRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setExpandedRequestId(isExpanded ? null : request.id)
                }
                style={styles.detailsAction}
              >
                <Text style={styles.detailsActionText}>
                  {isExpanded ? 'Hide details' : 'View details'}
                </Text>
              </Pressable>
            </View>
            <Text style={styles.statusChangeLabel}>Set demo status</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.statusOptions}
            >
              {requestStatuses.map((status) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: status === request.status }}
                  key={status}
                  onPress={() => updateRequestStatus(request, status)}
                  style={[
                    styles.statusOption,
                    status === request.status && styles.statusOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      status === request.status &&
                        styles.statusOptionTextSelected,
                    ]}
                  >
                    {status}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        );
      })
    ) : (
      <EmptyState message="Try another search or request-status filter." />
    );

  const renderPaymentList = () =>
    filteredTransactions.length ? (
      filteredTransactions.map(
        ({ id, requestId, serviceAmount, paymentStatus, request }) => {
          const commission = serviceAmount * 0.02;
          return (
            <View key={id} style={styles.recordCard}>
              <View style={styles.requestHeader}>
                <View style={styles.recordInfo}>
                  <Text style={styles.recordEyebrow}>{id}</Text>
                  <Text style={styles.recordTitle}>
                    {request?.problemTitle ?? 'Request unavailable'}
                  </Text>
                  <Text style={styles.recordSubtitle}>
                    Request {requestId}
                  </Text>
                </View>
                <StatusBadge label={paymentStatus} />
              </View>
              <View style={styles.paymentRows}>
                <PaymentRow
                  label="Fictional service amount"
                  value={formatAmount(serviceAmount)}
                />
                <PaymentRow
                  label="Platform commission (2%)"
                  value={formatAmount(commission)}
                />
                <PaymentRow
                  label="Payment status"
                  value={paymentStatus}
                  emphasized
                />
              </View>
              <Text style={styles.cardDisclaimer}>
                Fictional example only · no money was charged, moved or stored.
              </Text>
            </View>
          );
        },
      )
    ) : (
      <EmptyState message="Try another search or transaction-status filter." />
    );

  const sectionFilter =
    activeSection === 'Technicians' ? (
      <FilterChips
        values={['All', 'Verified', 'Pending', 'Rejected']}
        selected={technicianFilter}
        onSelect={setTechnicianFilter}
      />
    ) : activeSection === 'Customers' ? (
      <FilterChips
        values={['All', 'Active', 'Inactive']}
        selected={customerFilter}
        onSelect={setCustomerFilter}
      />
    ) : activeSection === 'Requests' ? (
      <FilterChips
        values={requestFilters}
        selected={requestFilter}
        onSelect={setRequestFilter}
      />
    ) : activeSection === 'Payments' ? (
      <FilterChips
        values={transactionFilters}
        selected={transactionFilter}
        onSelect={setTransactionFilter}
      />
    ) : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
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
              <Text style={styles.backButtonText}>← Customer Home</Text>
            </Pressable>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>ADMIN DEMO</Text>
            </View>
          </View>

          <Text style={styles.eyebrow}>FIXMATE · ADMIN SPACE</Text>
          <Text style={styles.title}>Admin Dashboard</Text>
          <Text style={styles.subtitle}>
            Review sample platform activity and manage temporary demo states.
          </Text>

          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerTitle}>
              Fictional demonstration dashboard
            </Text>
            <Text style={styles.disclaimerText}>
              All accounts, requests, verification labels, amounts and payment
              statuses are fictional. Changes are temporary frontend state;
              there is no real account management, verification, or payment
              processing.
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sections}
          >
            {sections.map((section) => (
              <SectionButton
                key={section}
                label={section}
                selected={activeSection === section}
                onPress={() => openSection(section)}
              />
            ))}
          </ScrollView>

          {activeSection === 'Overview' ? (
            <>
              <Text style={styles.sectionHeading}>Fictional platform overview</Text>
              <View style={styles.statsGrid}>
                <StatCard
                  label="Total customers"
                  value={customers.length}
                  hint="sample accounts"
                  accent="navy"
                />
                <StatCard
                  label="Total technicians"
                  value={demoTechnicians.length}
                  hint="fictional profiles"
                />
                <StatCard
                  label="Verified technicians"
                  value={verifiedTechnicianCount}
                  hint="demo label only"
                  accent="green"
                />
                <StatCard
                  label="Pending verification"
                  value={pendingVerificationCount}
                  hint="not real verification"
                  accent="amber"
                />
                <StatCard
                  label="Total requests"
                  value={requests.length}
                  hint="shared demo records"
                  accent="navy"
                />
                <StatCard
                  label="Pending requests"
                  value={
                    requests.filter(({ status }) => status === 'Pending').length
                  }
                  accent="amber"
                />
                <StatCard
                  label="Completed requests"
                  value={
                    requests.filter(({ status }) => status === 'Completed').length
                  }
                  accent="green"
                />
                <StatCard
                  label="Cancelled requests"
                  value={
                    requests.filter(({ status }) => status === 'Cancelled').length
                  }
                  accent="amber"
                />
                <StatCard
                  label="Demo transaction value"
                  value={formatAmount(demoTransactionValue)}
                  hint="simulated-success examples only"
                  accent="navy"
                />
                <StatCard
                  label="Platform commission (2%)"
                  value={formatAmount(demoCommission)}
                  hint="fictional estimate"
                  accent="teal"
                />
              </View>
              <View style={styles.commissionNotice}>
                <Text style={styles.commissionNoticeTitle}>
                  Demo payment overview
                </Text>
                <Text style={styles.commissionNoticeText}>
                  The transaction value and commission are calculated from
                  fictional example rows only. No actual payments or platform
                  fees have occurred.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openSection('Payments')}
                  style={styles.inlineLink}
                >
                  <Text style={styles.inlineLinkText}>
                    Review payment examples →
                  </Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.sectionHeading}>
                {activeSection} management
              </Text>
              {activeSection !== 'Technicians' && (
                <View style={styles.searchBox}>
                  <Text style={styles.searchIcon}>⌕</Text>
                  <TextInput
                    accessibilityLabel={`Search ${activeSection.toLowerCase()}`}
                    onChangeText={setSearch}
                    placeholder={`Search ${activeSection.toLowerCase()}...`}
                    placeholderTextColor={colors.slate400}
                    style={styles.searchInput}
                    value={search}
                  />
                </View>
              )}
              {activeSection === 'Technicians' && (
                <View style={styles.searchBox}>
                  <Text style={styles.searchIcon}>⌕</Text>
                  <TextInput
                    accessibilityLabel="Search technicians"
                    onChangeText={setSearch}
                    placeholder="Search name, specialty or location..."
                    placeholderTextColor={colors.slate400}
                    style={styles.searchInput}
                    value={search}
                  />
                </View>
              )}
              {sectionFilter}
              {feedback !== '' && (
                <View
                  accessibilityLiveRegion="polite"
                  style={styles.feedback}
                >
                  <Text style={styles.feedbackText}>{feedback}</Text>
                </View>
              )}
              {activeSection === 'Technicians' && renderTechnicianList()}
              {activeSection === 'Customers' && renderCustomerList()}
              {activeSection === 'Requests' && renderRequestList()}
              {activeSection === 'Payments' && renderPaymentList()}
            </>
          )}

          <View style={styles.roleNavigation}>
            <Text style={styles.roleNavigationTitle}>Separate demo roles</Text>
            <Text style={styles.roleNavigationText}>
              Return to Customer Home to open the customer experience or the
              technician dashboard. Admin tools here are not connected to a
              live service.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={styles.returnButton}
            >
              <Text style={styles.returnButtonText}>
                Return to Customer Home
              </Text>
            </Pressable>
          </View>
          <Text style={styles.footer}>
            Admin actions are simulated locally and are not saved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PaymentRow({
  label,
  value,
  emphasized = false,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <View style={styles.paymentRow}>
      <Text style={[styles.paymentLabel, emphasized && styles.paymentLabelEmphasized]}>
        {label}
      </Text>
      <Text style={[styles.paymentValue, emphasized && styles.paymentValueEmphasized]}>
        {value}
      </Text>
    </View>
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
  green: '#166534',
  amber: '#9A5B13',
  red: '#B42318',
} as const;

const styles = StyleSheet.create({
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
    maxWidth: 820,
    paddingTop: 16,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22,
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
    letterSpacing: 0.5,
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
  sections: {
    gap: 8,
    paddingVertical: 16,
  },
  sectionButton: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  sectionButtonSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  sectionButtonText: {
    color: colors.slate600,
    fontSize: 11,
    fontWeight: '700',
  },
  sectionButtonTextSelected: {
    color: colors.white,
  },
  sectionHeading: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 10,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    flexBasis: '31%',
    flexGrow: 1,
    minWidth: 145,
    overflow: 'hidden',
    padding: 13,
  },
  statAccent: {
    borderRadius: 2,
    height: 3,
    marginBottom: 10,
    width: 28,
  },
  statAccent_teal: {
    backgroundColor: colors.teal,
  },
  statAccent_navy: {
    backgroundColor: colors.navy,
  },
  statAccent_amber: {
    backgroundColor: '#D97706',
  },
  statAccent_green: {
    backgroundColor: colors.green,
  },
  statLabel: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 14,
    minHeight: 28,
  },
  statValue: {
    color: colors.navy,
    fontSize: 19,
    fontWeight: '800',
    marginTop: 3,
  },
  statHint: {
    color: colors.slate400,
    fontSize: 9,
    lineHeight: 13,
    marginTop: 3,
  },
  commissionNotice: {
    backgroundColor: colors.paleTeal,
    borderColor: '#B8E1D6',
    borderRadius: 13,
    borderWidth: 1,
    marginTop: 15,
    padding: 13,
  },
  commissionNoticeTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  commissionNoticeText: {
    color: colors.slate600,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },
  inlineLink: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingVertical: 4,
  },
  inlineLinkText: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '800',
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 11,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 46,
    paddingHorizontal: 12,
  },
  searchIcon: {
    color: colors.teal,
    fontSize: 23,
    marginRight: 8,
  },
  searchInput: {
    color: colors.navy,
    flex: 1,
    fontSize: 12,
    minHeight: 44,
    paddingVertical: 0,
  },
  filterList: {
    gap: 7,
    paddingVertical: 11,
  },
  filterChip: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  filterChipSelected: {
    backgroundColor: colors.paleTeal,
    borderColor: colors.teal,
  },
  filterChipText: {
    color: colors.slate600,
    fontSize: 10,
    fontWeight: '700',
  },
  filterChipTextSelected: {
    color: colors.teal,
  },
  feedback: {
    backgroundColor: colors.paleTeal,
    borderRadius: 10,
    marginBottom: 10,
    padding: 10,
  },
  feedbackText: {
    color: colors.teal,
    fontSize: 10,
    lineHeight: 16,
    fontWeight: '700',
  },
  recordCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    padding: 13,
  },
  recordHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.paleTeal,
    borderRadius: 21,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  customerAvatar: {
    backgroundColor: colors.paleLavender,
  },
  avatarText: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '800',
  },
  recordInfo: {
    flex: 1,
    marginLeft: 10,
    marginRight: 8,
  },
  recordTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
  },
  recordSubtitle: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 2,
  },
  recordEyebrow: {
    color: colors.teal,
    fontSize: 9,
    fontWeight: '800',
    marginBottom: 3,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  badgePositive: {
    backgroundColor: '#DCFCE7',
  },
  badgePending: {
    backgroundColor: '#FFF7ED',
  },
  badgeNegative: {
    backgroundColor: '#FEF2F2',
  },
  badgeNeutral: {
    backgroundColor: colors.paleLavender,
  },
  statusBadgeText: {
    color: colors.navy,
    fontSize: 8,
    fontWeight: '800',
  },
  recordMeta: {
    color: colors.slate600,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 7,
  },
  actionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 11,
  },
  approveButton: {
    backgroundColor: colors.paleTeal,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  approveButtonText: {
    color: colors.teal,
    fontSize: 10,
    fontWeight: '800',
  },
  rejectButton: {
    backgroundColor: '#FEF2F2',
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  rejectButtonText: {
    color: colors.red,
    fontSize: 10,
    fontWeight: '800',
  },
  detailsAction: {
    backgroundColor: colors.slate100,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  detailsActionText: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '700',
  },
  cardDisclaimer: {
    color: colors.slate400,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 9,
  },
  requestHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailsPanel: {
    backgroundColor: colors.slate100,
    borderRadius: 10,
    marginTop: 10,
    padding: 10,
  },
  detailsPanelHeading: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '800',
  },
  statusChangeLabel: {
    color: colors.slate500,
    fontSize: 9,
    fontWeight: '700',
    marginTop: 11,
  },
  statusOptions: {
    gap: 6,
    paddingTop: 7,
  },
  statusOption: {
    backgroundColor: colors.slate100,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  statusOptionSelected: {
    backgroundColor: colors.paleTeal,
    borderColor: colors.teal,
  },
  statusOptionText: {
    color: colors.slate600,
    fontSize: 9,
    fontWeight: '700',
  },
  statusOptionTextSelected: {
    color: colors.teal,
  },
  paymentRows: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    marginTop: 10,
    paddingTop: 4,
  },
  paymentRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
  },
  paymentLabel: {
    color: colors.slate500,
    flex: 1,
    fontSize: 10,
    marginRight: 10,
  },
  paymentLabelEmphasized: {
    color: colors.navy,
    fontWeight: '800',
  },
  paymentValue: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'right',
  },
  paymentValueEmphasized: {
    color: colors.teal,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    padding: 20,
  },
  emptyStateTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyStateText: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
    textAlign: 'center',
  },
  roleNavigation: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    marginTop: 15,
    padding: 13,
  },
  roleNavigationTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  roleNavigationText: {
    color: colors.slate600,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },
  returnButton: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 9,
    marginTop: 11,
    minHeight: 39,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  returnButtonText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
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
