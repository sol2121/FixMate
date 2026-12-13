import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import type { ReactNode } from 'react';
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
import {
  demoTechnicians,
  type DemoTechnician,
} from '../data/demoTechnicians';
import { repairCategories } from '../data/repairCategories';
import { repairGuides } from '../data/repairGuides';

type AdminSection =
  | 'Overview'
  | 'Technicians'
  | 'Customers'
  | 'Requests'
  | 'Categories'
  | 'Guides'
  | 'Payments'
  | 'Reports';
type VerificationStatus =
  | 'Verified (demo)'
  | 'Pending verification'
  | 'Rejected (demo)';
type TechnicianAccountStatus = 'Active' | 'Suspended';
type AdminDialog =
  | { kind: 'customer-details'; customer: DemoCustomer }
  | { kind: 'customer-status'; customer: DemoCustomer }
  | { kind: 'technician-details'; technician: DemoTechnician }
  | { kind: 'technician-edit'; technician: DemoTechnician }
  | { kind: 'technician-approve'; technician: DemoTechnician }
  | { kind: 'technician-reject'; technician: DemoTechnician }
  | { kind: 'technician-status'; technician: DemoTechnician };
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
  'Categories',
  'Guides',
  'Payments',
  'Reports',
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
const initialTechnicianAccountStatuses = Object.fromEntries(
  demoTechnicians.map(({ id }) => [id, 'Active']),
) as Record<string, TechnicianAccountStatus>;
const availabilityOptions: DemoTechnician['availability'][] = [
  'Available today',
  'Busy today',
  'Currently unavailable',
];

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
  const styles = useThemedStyles(baseStyles);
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
  const styles = useThemedStyles(baseStyles);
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
  const styles = useThemedStyles(baseStyles);
  const { width } = useWindowDimensions();
  return (
    <View style={[styles.statCard, width >= 860 && styles.statCardWide]}>
      <View style={[styles.statAccent, styles[`statAccent_${accent}`]]} />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      {hint && <Text style={styles.statHint}>{hint}</Text>}
    </View>
  );
}

function StatusBadge({ label }: { label: string }) {
  const styles = useThemedStyles(baseStyles);
  const style = label.includes('Verified') || label === 'Completed' || label === 'Active' || label === 'Simulated success'
    ? styles.badgePositive
    : label.includes('Pending') || label === 'Pending' || label === 'Not processed'
      ? styles.badgePending
      : label.includes('Rejected') || label === 'Cancelled' || label === 'Inactive' || label === 'Suspended' || label === 'Simulated cancellation'
        ? styles.badgeNegative
        : styles.badgeNeutral;

  return (
    <View style={[styles.statusBadge, style]}>
      <Text style={styles.statusBadgeText}>{label}</Text>
    </View>
  );
}

function EmptyState({ message }: { message: string }) {
  const styles = useThemedStyles(baseStyles);
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>No matching demo records</Text>
      <Text style={styles.emptyStateText}>{message}</Text>
    </View>
  );
}

type AdminTableColumn = {
  label: string;
  flex?: number;
};

type AdminTableRow = {
  key: string;
  cells: ReactNode[];
};

function AdminTable({
  columns,
  rows,
}: {
  columns: AdminTableColumn[];
  rows: AdminTableRow[];
}) {
  const styles = useThemedStyles(baseStyles);

  return (
    <View style={styles.table}>
      <View style={[styles.tableRow, styles.tableHeader]}>
        {columns.map((column) => (
          <Text
            key={column.label}
            style={[styles.tableHeading, { flex: column.flex ?? 1 }]}
          >
            {column.label}
          </Text>
        ))}
      </View>
      {rows.map((row) => (
        <View key={row.key} style={styles.tableRow}>
          {row.cells.map((cell, index) => (
            <View
              key={`${row.key}-${index}`}
              style={[
                styles.tableCell,
                { flex: columns[index]?.flex ?? 1 },
              ]}
            >
              {cell}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function RequestStatusOptions({
  request,
  onSelect,
}: {
  request: DemoServiceRequest;
  onSelect: (status: DemoServiceRequestStatus) => void;
}) {
  const styles = useThemedStyles(baseStyles);

  return (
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
          onPress={() => onSelect(status)}
          style={[
            styles.statusOption,
            status === request.status && styles.statusOptionSelected,
          ]}
        >
          <Text
            style={[
              styles.statusOptionText,
              status === request.status && styles.statusOptionTextSelected,
            ]}
          >
            {status}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function DialogHeading({
  eyebrow,
  title,
  onClose,
}: {
  eyebrow: string;
  title: string;
  onClose: () => void;
}) {
  const styles = useThemedStyles(baseStyles);
  return (
    <View style={styles.dialogHeading}>
      <View style={styles.dialogHeadingCopy}>
        <Text style={styles.dialogEyebrow}>{eyebrow}</Text>
        <Text accessibilityRole="header" style={styles.dialogTitle}>
          {title}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close dialog"
        onPress={onClose}
        style={styles.dialogCloseButton}
      >
        <Text style={styles.dialogCloseText}>×</Text>
      </Pressable>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const styles = useThemedStyles(baseStyles);
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function DialogAction({
  label,
  variant,
  onPress,
  disabled = false,
}: {
  label: string;
  variant: 'primary' | 'danger' | 'secondary';
  onPress: () => void;
  disabled?: boolean;
}) {
  const styles = useThemedStyles(baseStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.dialogAction,
        styles[`dialogAction_${variant}`],
        disabled && styles.dialogActionDisabled,
      ]}
    >
      <Text
        style={[
          styles.dialogActionText,
          styles[`dialogActionText_${variant}`],
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function AdminDashboardScreen({
  requests,
  onBack,
  onUpdateRequest,
}: AdminDashboardScreenProps) {
  const styles = useThemedStyles(baseStyles);
  const { mode, toggleTheme } = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const [activeSection, setActiveSection] = useState<AdminSection>('Overview');
  const [search, setSearch] = useState('');
  const [technicians, setTechnicians] = useState(demoTechnicians);
  const [verificationStatuses, setVerificationStatuses] =
    useState(initialVerificationStatuses);
  const [technicianAccountStatuses, setTechnicianAccountStatuses] =
    useState(initialTechnicianAccountStatuses);
  const [rejectionReasons, setRejectionReasons] = useState<
    Record<string, string>
  >({});
  const [customers, setCustomers] = useState(demoCustomers);
  const [technicianFilter, setTechnicianFilter] = useState('All');
  const [technicianAccountFilter, setTechnicianAccountFilter] =
    useState('All');
  const [customerFilter, setCustomerFilter] = useState('All');
  const [requestFilter, setRequestFilter] = useState('All');
  const [transactionFilter, setTransactionFilter] = useState('All');
  const [guideCategoryFilter, setGuideCategoryFilter] = useState('All');
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(
    null,
  );
  const [feedback, setFeedback] = useState('');
  const [dialog, setDialog] = useState<AdminDialog | null>(null);
  const [dialogError, setDialogError] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [editSkills, setEditSkills] = useState('');
  const [editServiceArea, setEditServiceArea] = useState('');
  const [editAvailability, setEditAvailability] =
    useState<DemoTechnician['availability']>('Available today');

  const technicianStatuses = technicians.map((technician) => ({
    technician,
    status:
      verificationStatuses[technician.id] ?? 'Pending verification',
    accountStatus: technicianAccountStatuses[technician.id] ?? 'Active',
  }));
  const verifiedTechnicianCount = technicianStatuses.filter(
    ({ status }) => status === 'Verified (demo)',
  ).length;
  const pendingVerificationCount = technicianStatuses.filter(
    ({ status }) => status === 'Pending verification',
  ).length;
  const simulatedTransactions = useMemo(
    () =>
      demoTransactions.map((transaction) => ({
        ...transaction,
        request: requests.find(({ id }) => id === transaction.requestId),
      })),
    [requests],
  );
  const demoTransactionValue = demoTransactions
    .filter(({ paymentStatus }) => paymentStatus === 'Simulated success')
    .reduce((sum, { serviceAmount }) => sum + serviceAmount, 0);
  const commissionEligibleValue = simulatedTransactions
    .filter(
      ({ paymentStatus, request }) =>
        paymentStatus === 'Simulated success' && request?.status === 'Completed',
    )
    .reduce((sum, { serviceAmount }) => sum + serviceAmount, 0);
  const demoCommission = commissionEligibleValue * 0.02;

  const filteredTechnicians = useMemo(
    () =>
      technicianStatuses.filter(({ technician, status, accountStatus }) => {
        const verificationMatches =
          technicianFilter === 'All' ||
          (technicianFilter === 'Verified' &&
            status === 'Verified (demo)') ||
          (technicianFilter === 'Pending' &&
            status === 'Pending verification') ||
          (technicianFilter === 'Rejected' &&
            status === 'Rejected (demo)');
        const accountMatches =
          technicianAccountFilter === 'All' ||
          accountStatus === technicianAccountFilter;
        return (
          verificationMatches &&
          accountMatches &&
          matchesSearch(search, [
            technician.fullName,
            technician.specialty,
            technician.location,
            technician.availability,
            technician.skills.join(', '),
            status,
            accountStatus,
          ])
        );
      }),
    [
      search,
      technicianAccountFilter,
      technicianAccountStatuses,
      technicianFilter,
      technicians,
      verificationStatuses,
    ],
  );

  const filteredCustomers = useMemo(
    () =>
      customers.filter(
        (customer) =>
          (customerFilter === 'All' || customer.status === customerFilter) &&
          matchesSearch(search, [
            customer.fullName,
            customer.username,
            customer.email,
            customer.location,
            customer.id,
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

  const openDialog = (nextDialog: AdminDialog) => {
    setDialogError('');
    setDialog(nextDialog);
  };

  const closeDialog = () => {
    setDialog(null);
    setDialogError('');
  };

  const toggleCustomerStatus = (customer: DemoCustomer) => {
    openDialog({ kind: 'customer-status', customer });
  };

  const confirmCustomerStatusChange = (customer: DemoCustomer) => {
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
    closeDialog();
  };

  const openTechnicianEdit = (technician: DemoTechnician) => {
    setEditSkills(technician.skills.join(', '));
    setEditServiceArea(technician.location);
    setEditAvailability(technician.availability);
    openDialog({ kind: 'technician-edit', technician });
  };

  const saveTechnicianProfile = () => {
    if (dialog?.kind !== 'technician-edit') {
      return;
    }

    const skills = editSkills
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean);
    const serviceArea = editServiceArea.trim();

    if (skills.length === 0) {
      setDialogError('Enter at least one skill.');
      return;
    }
    if (serviceArea === '') {
      setDialogError('Enter a service area.');
      return;
    }

    setTechnicians((current) =>
      current.map((technician) =>
        technician.id === dialog.technician.id
          ? {
              ...technician,
              skills,
              location: serviceArea,
              availability: editAvailability,
            }
          : technician,
      ),
    );
    setFeedback(
      `${dialog.technician.fullName} profile updated in temporary demo state only.`,
    );
    closeDialog();
  };

  const confirmTechnicianApproval = (technician: DemoTechnician) => {
    updateVerification(
      technician.id,
      'Verified (demo)',
      technician.fullName,
    );
    closeDialog();
  };

  const confirmTechnicianRejection = (technician: DemoTechnician) => {
    const reason = rejectionReason.trim();
    if (reason === '') {
      setDialogError('Enter a reason before rejecting this application.');
      return;
    }

    setRejectionReasons((current) => ({
      ...current,
      [technician.id]: reason,
    }));
    updateVerification(
      technician.id,
      'Rejected (demo)',
      technician.fullName,
    );
    setFeedback(
      `${technician.fullName}: Rejected (demo). Reason: ${reason}. This is temporary demo state only.`,
    );
    setRejectionReason('');
    closeDialog();
  };

  const confirmTechnicianAccountChange = (technician: DemoTechnician) => {
    const currentStatus =
      technicianAccountStatuses[technician.id] ?? 'Active';
    const nextStatus: TechnicianAccountStatus =
      currentStatus === 'Active' ? 'Suspended' : 'Active';
    setTechnicianAccountStatuses((current) => ({
      ...current,
      [technician.id]: nextStatus,
    }));
    setFeedback(
      `${technician.fullName} account marked ${nextStatus.toLowerCase()} in this demo only.`,
    );
    closeDialog();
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

  const renderTechnicianActions = (
    technician: DemoTechnician,
    accountStatus: TechnicianAccountStatus,
  ) => (
    <View style={styles.tableActions}>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          openDialog({ kind: 'technician-details', technician })
        }
        style={styles.detailsAction}
      >
        <Text style={styles.detailsActionText}>Details</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          openDialog({ kind: 'technician-approve', technician })
        }
        style={styles.approveButton}
      >
        <Text style={styles.approveButtonText}>Approve demo</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setRejectionReason('');
          openDialog({ kind: 'technician-reject', technician });
        }}
        style={styles.rejectButton}
      >
        <Text style={styles.rejectButtonText}>Reject demo</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          openDialog({ kind: 'technician-status', technician })
        }
        style={styles.detailsAction}
      >
        <Text style={styles.detailsActionText}>
          {accountStatus === 'Active' ? 'Suspend' : 'Reactivate'}
        </Text>
      </Pressable>
    </View>
  );

  const renderTechnicianList = () => {
    if (!filteredTechnicians.length) {
      return (
        <EmptyState message="Try a different search or verification filter." />
      );
    }

    if (isWide) {
      return (
        <AdminTable
          columns={[
            { label: 'Applicant', flex: 1.4 },
            { label: 'Skills / experience', flex: 2 },
            { label: 'Service area', flex: 1.3 },
            { label: 'Verification', flex: 1.1 },
            { label: 'Account status', flex: 1 },
            { label: 'Actions', flex: 2.4 },
          ]}
          rows={filteredTechnicians.map(
            ({ technician, status, accountStatus }) => ({
            key: technician.id,
            cells: [
              <View key="applicant" style={styles.tableIdentity}>
                <View style={[styles.avatar, styles.tableAvatar]}>
                  <Text style={styles.avatarText}>{technician.initials}</Text>
                </View>
                <View style={styles.tableIdentityInfo}>
                  <Text style={styles.recordTitle}>{technician.fullName}</Text>
                  <Text style={styles.recordSubtitle}>
                    {technician.specialty}
                  </Text>
                </View>
              </View>,
              <View key="profile">
                <Text style={styles.tableText}>
                  {technician.skills.join(', ')}
                </Text>
                <Text style={styles.tableMeta}>
                  {technician.experienceYears} years ·{' '}
                  {technician.availability}
                </Text>
              </View>,
              <Text key="area" style={styles.tableText}>
                {technician.location}
              </Text>,
              <View key="verification">
                <Text style={styles.tableMeta}>Verification</Text>
                <StatusBadge label={status} />
              </View>,
              <View key="account">
                <Text style={styles.tableMeta}>Account</Text>
                <StatusBadge label={accountStatus} />
              </View>,
              <View key="actions">
                {renderTechnicianActions(technician, accountStatus)}
              </View>,
            ],
            }),
          )}
        />
      );
    }

    return filteredTechnicians.map(
      ({ technician, status, accountStatus }) => (
      <View key={technician.id} style={styles.recordCard}>
        <View style={styles.recordHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{technician.initials}</Text>
          </View>
          <View style={styles.recordInfo}>
            <Text style={styles.recordTitle}>{technician.fullName}</Text>
            <Text style={styles.recordSubtitle}>{technician.specialty}</Text>
          </View>
          <View style={styles.technicianStatuses}>
            <Text style={styles.statusCaption}>Verification</Text>
            <StatusBadge label={status} />
            <Text style={styles.statusCaption}>Account</Text>
            <StatusBadge label={accountStatus} />
          </View>
        </View>
        <Text style={styles.recordMeta}>{technician.location}</Text>
        <Text style={styles.recordMeta}>
          {technician.experienceYears} years · {technician.availability}
        </Text>
        <Text style={styles.recordMeta}>
          Skills: {technician.skills.join(', ')}
        </Text>
        <Text style={styles.cardDisclaimer}>
          Account status starts as Active for this local demo. Qualification
          details and contact information are not included in the sample data.
        </Text>
        {rejectionReasons[technician.id] && (
          <Text style={styles.cardDisclaimer}>
            Demo rejection reason: {rejectionReasons[technician.id]}
          </Text>
        )}
        {renderTechnicianActions(technician, accountStatus)}
      </View>
      ),
    );
  };

  const renderCustomerActions = (customer: DemoCustomer) => (
    <View style={styles.tableActions}>
      <Pressable
        accessibilityRole="button"
        onPress={() => openDialog({ kind: 'customer-details', customer })}
        style={styles.detailsAction}
      >
        <Text style={styles.detailsActionText}>Details</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => toggleCustomerStatus(customer)}
        style={customer.status === 'Active' ? styles.rejectButton : styles.approveButton}
      >
        <Text
          style={
            customer.status === 'Active'
              ? styles.rejectButtonText
              : styles.approveButtonText
          }
        >
          {customer.status === 'Active' ? 'Deactivate' : 'Activate'}
        </Text>
      </Pressable>
    </View>
  );

  const renderCustomerList = () => {
    if (!filteredCustomers.length) {
      return (
        <EmptyState message="Try a different search or account-status filter." />
      );
    }

    if (isWide) {
      return (
        <AdminTable
          columns={[
            { label: 'Customer', flex: 1.5 },
            { label: 'Email', flex: 1.7 },
            { label: 'Service area', flex: 1.5 },
            { label: 'Status', flex: 0.9 },
            { label: 'Actions', flex: 1.6 },
          ]}
          rows={filteredCustomers.map((customer) => ({
            key: customer.id,
            cells: [
              <Text key="name" style={styles.recordTitle}>
                {customer.fullName}
              </Text>,
              <Text key="email" style={styles.tableText}>
                {customer.email}
              </Text>,
              <Text key="area" style={styles.tableText}>
                {customer.location}
              </Text>,
              <StatusBadge key="status" label={customer.status} />,
              <View key="actions">{renderCustomerActions(customer)}</View>,
            ],
          }))}
        />
      );
    }

    return filteredCustomers.map((customer) => (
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
          {renderCustomerActions(customer)}
          <Text style={styles.cardDisclaimer}>
            Fictional account example · status changes are temporary demo state.
          </Text>
        </View>
      ));
  };

  const renderRequestList = () => {
    if (!filteredRequests.length) {
      return (
        <EmptyState message="Try another search or request-status filter." />
      );
    }

    if (isWide) {
      return (
        <AdminTable
          columns={[
            { label: 'Request', flex: 1.8 },
            { label: 'Category', flex: 1.1 },
            { label: 'Technician', flex: 1.2 },
            { label: 'Requested', flex: 0.9 },
            { label: 'Status and update', flex: 2 },
            { label: 'Details', flex: 1.1 },
          ]}
          rows={filteredRequests.map((request) => {
            const assignedTechnician = demoTechnicians.find(
              ({ id }) => id === request.technicianId,
            );
            const isExpanded = expandedRequestId === request.id;

            return {
              key: request.id,
              cells: [
                <View key="request">
                  <Text style={styles.tableMeta}>{request.id}</Text>
                  <Text style={styles.recordTitle}>{request.problemTitle}</Text>
                  {isExpanded && (
                    <Text style={styles.tableMeta}>{request.description}</Text>
                  )}
                </View>,
                <Text key="category" style={styles.tableText}>
                  {request.category}
                </Text>,
                <Text key="technician" style={styles.tableText}>
                  {assignedTechnician?.fullName ?? 'Unassigned'}
                </Text>,
                <Text key="date" style={styles.tableText}>
                  {request.requestDate}
                </Text>,
                <View key="status" style={styles.tableStatus}>
                  <StatusBadge label={request.status} />
                  <RequestStatusOptions
                    request={request}
                    onSelect={(status) => updateRequestStatus(request, status)}
                  />
                </View>,
                <View key="details">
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
                  {isExpanded && (
                    <Text style={styles.tableMeta}>
                      Preferred: {request.preferredServiceDate}
                      {'\n'}Area: {request.location || 'Not provided'}
                    </Text>
                  )}
                </View>,
              ],
            };
          })}
        />
      );
    }

    return filteredRequests.map((request) => {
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
            <RequestStatusOptions
              request={request}
              onSelect={(status) => updateRequestStatus(request, status)}
            />
          </View>
        );
      });
  };

  const renderPaymentList = () => {
    if (!filteredTransactions.length) {
      return (
        <EmptyState message="Try another search or transaction-status filter." />
      );
    }

    const makeCommissionCell = (
      paymentStatus: string,
      request: DemoServiceRequest | undefined,
      serviceAmount: number,
    ) => {
      const eligible =
        paymentStatus === 'Simulated success' && request?.status === 'Completed';
      return eligible ? formatAmount(serviceAmount * 0.02) : 'Not earned';
    };

    if (isWide) {
      return (
        <AdminTable
          columns={[
            { label: 'Transaction / request', flex: 1.8 },
            { label: 'Service', flex: 1.3 },
            { label: 'Payment status', flex: 1.3 },
            { label: 'Amount', flex: 0.9 },
            { label: 'Commission (2%)', flex: 1.1 },
          ]}
          rows={filteredTransactions.map(
            ({ id, requestId, serviceAmount, paymentStatus, request }) => ({
              key: id,
              cells: [
                <View key="transaction">
                  <Text style={styles.recordTitle}>{id}</Text>
                  <Text style={styles.tableMeta}>Request {requestId}</Text>
                </View>,
                <Text key="service" style={styles.tableText}>
                  {request?.problemTitle ?? 'Request unavailable'}
                </Text>,
                <StatusBadge key="status" label={paymentStatus} />,
                <Text key="amount" style={styles.tableText}>
                  {formatAmount(serviceAmount)}
                </Text>,
                <Text key="commission" style={styles.tableText}>
                  {makeCommissionCell(paymentStatus, request, serviceAmount)}
                </Text>,
              ],
            }),
          )}
        />
      );
    }

    return filteredTransactions.map(
      ({ id, requestId, serviceAmount, paymentStatus, request }) => {
        const commissionEligible =
          paymentStatus === 'Simulated success' && request?.status === 'Completed';
        const commission = commissionEligible ? serviceAmount * 0.02 : 0;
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
                  label="Commission (2%, eligible only)"
                  value={
                    commissionEligible ? formatAmount(commission) : 'Not earned'
                  }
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
    );
  };

  const renderCategories = () => {
    const filteredCategories = repairCategories.filter((category) =>
      matchesSearch(search, [category.title, category.subtitle]),
    );

    return filteredCategories.length ? (
      <View style={isWide ? styles.recordGrid : undefined}>
        {filteredCategories.map((category) => (
          <View
            key={category.title}
            style={[styles.recordCard, isWide && styles.recordGridCard]}
          >
            <Text style={styles.recordTitle}>
              {category.icon} {category.title}
            </Text>
            <Text style={styles.recordSubtitle}>{category.subtitle}</Text>
            <Text style={styles.cardDisclaimer}>
              Linked guide: {category.guideId} · View-only demo data
            </Text>
          </View>
        ))}
      </View>
    ) : (
      <EmptyState message="Try another search for a repair category." />
    );
  };

  const renderGuides = () => {
    const filteredGuides = repairGuides.filter((guide) =>
      (guideCategoryFilter === 'All' ||
        guide.category === guideCategoryFilter) &&
      matchesSearch(search, [
        guide.title,
        guide.category,
        guide.summary,
        guide.problemDescription,
      ]),
    );

    return filteredGuides.length ? (
      <View style={isWide ? styles.recordGrid : undefined}>
        {filteredGuides.map((guide) => (
          <View
            key={guide.id}
            style={[styles.recordCard, isWide && styles.recordGridCard]}
          >
            <Text style={styles.recordTitle}>
              {guide.categoryIcon} {guide.title}
            </Text>
            <Text style={styles.recordSubtitle}>{guide.category}</Text>
            <Text style={styles.recordMeta}>{guide.summary}</Text>
            <Text style={styles.recordMeta}>{guide.problemDescription}</Text>
            <Text style={styles.cardDisclaimer}>
              View-only safety guidance. Language and attachment metadata are
              not present in the demo data; there is no upload or publishing
              service.
            </Text>
          </View>
        ))}
      </View>
    ) : (
      <EmptyState message="Try another search for a repair guide." />
    );
  };

  const renderReports = () => (
    <View style={styles.recordCard}>
      <Text style={styles.recordTitle}>Demo activity summary</Text>
      <View style={styles.paymentRows}>
        <PaymentRow label="Sample customers" value={`${customers.length}`} />
        <PaymentRow
          label="Sample technicians"
          value={`${demoTechnicians.length}`}
        />
        <PaymentRow label="Sample service requests" value={`${requests.length}`} />
        <PaymentRow
          label="Repair categories"
          value={`${repairCategories.length}`}
        />
        <PaymentRow label="Repair guides" value={`${repairGuides.length}`} />
        <PaymentRow
          label="Payment examples"
          value={`${demoTransactions.length}`}
        />
      </View>
      <Text style={styles.cardDisclaimer}>
        Counts are calculated from fictional demo data only; no real reports
        are generated or exported.
      </Text>
    </View>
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
    ) : activeSection === 'Guides' ? (
      <FilterChips
        values={['All', ...repairCategories.map(({ title }) => title)]}
        selected={guideCategoryFilter}
        onSelect={setGuideCategoryFilter}
      />
    ) : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, isWide && styles.containerWide]}>
          <View style={styles.header}>
            <View style={styles.brandCluster}>
              <View style={styles.brandMark}>
                <Text style={styles.brandMarkText}>FM</Text>
              </View>
              <View style={styles.brandCopy}>
                <Text style={styles.brandTitle}>FixMate</Text>
                <Text style={styles.brandSubtitle}>
                  Admin Console · Dilla Town
                </Text>
              </View>
            </View>
            <View style={styles.headerActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
                onPress={toggleTheme}
                style={({ pressed }) => [
                  styles.headerButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.headerButtonText}>
                  {mode === 'light' ? '◐ Dark mode' : '☀ Light mode'}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => openSection('Guides')}
                style={({ pressed }) => [
                  styles.headerButton,
                  styles.headerButtonPrimary,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.headerButtonText,
                    styles.headerButtonPrimaryText,
                  ]}
                >
                  Repair guides
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={onBack}
                style={({ pressed }) => [
                  styles.headerButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.headerButtonText}>Exit</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.heroHeader}>
            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>FIXMATE · ADMIN SPACE</Text>
              <Text style={styles.title}>Admin Dashboard</Text>
              <Text style={styles.subtitle}>
                Review sample platform activity and manage temporary demo states.
              </Text>
            </View>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>ADMIN DEMO</Text>
            </View>
          </View>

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
              <Text accessibilityRole="header" style={styles.sectionHeading}>
                Dashboard overview
              </Text>
              <View style={[styles.statsGrid, isWide && styles.statsGridWide]}>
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
                  label="Total transaction volume"
                  value={formatAmount(demoTransactionValue)}
                  hint="simulated-success payments"
                  accent="navy"
                />
                <StatCard
                  label="Platform commission (2%)"
                  value={formatAmount(demoCommission)}
                  hint="completed + confirmed only"
                  accent="teal"
                />
              </View>
              <View style={styles.overviewPanels}>
                <View style={[styles.commissionNotice, styles.overviewPanel]}>
                  <Text style={styles.commissionNoticeTitle}>
                    Chapa payments · 2% commission
                  </Text>
                  <Text style={styles.commissionNoticeText}>
                    Demo only; Chapa is not connected. Commission is counted
                    only when a request is Completed and its payment is
                    Simulated success. No actual payments or fees occurred.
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
                <View style={[styles.quickAccess, styles.overviewPanel]}>
                  <Text style={styles.commissionNoticeTitle}>Quick access</Text>
                  <Text style={styles.commissionNoticeText}>
                    Open the existing demo tools for verification and guide
                    listings.
                  </Text>
                  <View style={styles.quickLinks}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => openSection('Technicians')}
                      style={styles.quickLink}
                    >
                      <Text style={styles.quickLinkText}>
                        Review technicians · {pendingVerificationCount}
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => openSection('Guides')}
                      style={styles.quickLink}
                    >
                      <Text style={styles.quickLinkText}>
                        Browse repair guides · {repairGuides.length}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </>
          ) : (
            <>
              <Text accessibilityRole="header" style={styles.sectionHeading}>
                {activeSection} management
              </Text>
              {activeSection !== 'Technicians' &&
                activeSection !== 'Reports' && (
                <View style={styles.searchBox}>
                  <Text style={styles.searchIcon}>⌕</Text>
                  <TextInput
                    accessibilityLabel={`Search ${activeSection.toLowerCase()}`}
                    onChangeText={setSearch}
                    placeholder={
                      activeSection === 'Customers'
                        ? 'Search name, username or email...'
                        : `Search ${activeSection.toLowerCase()}...`
                    }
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
                    placeholder="Search name, skill, service area or availability..."
                    placeholderTextColor={colors.slate400}
                    style={styles.searchInput}
                    value={search}
                  />
                </View>
              )}
              {activeSection === 'Technicians' && (
                <Text style={styles.managementNote}>
                  Verification and account status are separate demo states.
                  Technician records default to Active; contact and
                  qualification details are not included in the sample data.
                </Text>
              )}
              {activeSection === 'Customers' && (
                <Text style={styles.managementNote}>
                  Details include only fields present in the sample records;
                  usernames and phone numbers are not currently provided.
                </Text>
              )}
              {sectionFilter}
              {activeSection === 'Technicians' && (
                <FilterChips
                  values={['All', 'Active', 'Suspended']}
                  selected={technicianAccountFilter}
                  onSelect={setTechnicianAccountFilter}
                />
              )}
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
              {activeSection === 'Categories' && renderCategories()}
              {activeSection === 'Guides' && renderGuides()}
              {activeSection === 'Payments' && renderPaymentList()}
              {activeSection === 'Reports' && renderReports()}
            </>
          )}

          <View style={styles.roleNavigation}>
            <Text style={styles.roleNavigationTitle}>Separate demo roles</Text>
            <Text style={styles.roleNavigationText}>
              Return to the welcome page to switch demo roles. Admin
              tools here are not connected to a live service.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={styles.returnButton}
            >
              <Text style={styles.returnButtonText}>
                Return to welcome page
              </Text>
            </Pressable>
          </View>
          <Text style={styles.footer}>
            Admin actions are simulated locally and are not saved.
          </Text>
        </View>
      </ScrollView>
      <Modal
        animationType="fade"
        onRequestClose={closeDialog}
        transparent
        visible={dialog !== null}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalAvoider}
          >
            <ScrollView
              contentContainerStyle={styles.modalScrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.modalCard}>
                {dialog?.kind === 'customer-details' && (
                  <>
                    <DialogHeading
                      eyebrow="Customer record · demo"
                      onClose={closeDialog}
                      title={dialog.customer.fullName}
                    />
                    <View style={styles.dialogDetails}>
                      <DetailRow label="Record ID" value={dialog.customer.id} />
                      <DetailRow
                        label="Full name"
                        value={dialog.customer.fullName}
                      />
                      <DetailRow
                        label="Username"
                        value={
                          dialog.customer.username || 'Not provided in demo data'
                        }
                      />
                      <DetailRow
                        label="Email"
                        value={dialog.customer.email}
                      />
                      <DetailRow
                        label="Phone"
                        value={
                          dialog.customer.phone || 'Not provided in demo data'
                        }
                      />
                      <DetailRow
                        label="Service area"
                        value={dialog.customer.location}
                      />
                      <DetailRow
                        label="Account status"
                        value={dialog.customer.status}
                      />
                    </View>
                    <Text style={styles.dialogNote}>
                      This fictional account record and any status changes exist
                      only in temporary frontend state.
                    </Text>
                    <View style={styles.dialogActions}>
                      <DialogAction
                        label="Close"
                        onPress={closeDialog}
                        variant="secondary"
                      />
                      <DialogAction
                        label={
                          dialog.customer.status === 'Active'
                            ? 'Deactivate'
                            : 'Activate'
                        }
                        onPress={() =>
                          openDialog({
                            kind: 'customer-status',
                            customer: dialog.customer,
                          })
                        }
                        variant={
                          dialog.customer.status === 'Active'
                            ? 'danger'
                            : 'primary'
                        }
                      />
                    </View>
                  </>
                )}
                {dialog?.kind === 'customer-status' && (
                  <>
                    <DialogHeading
                      eyebrow="Confirm demo action"
                      onClose={closeDialog}
                      title="Change customer status?"
                    />
                    <Text style={styles.dialogBody}>
                      Set {dialog.customer.fullName} to{' '}
                      {dialog.customer.status === 'Active'
                        ? 'Inactive'
                        : 'Active'}
                      ? This affects only the local demo record.
                    </Text>
                    <View style={styles.dialogActions}>
                      <DialogAction
                        label="Cancel"
                        onPress={closeDialog}
                        variant="secondary"
                      />
                      <DialogAction
                        label={
                          dialog.customer.status === 'Active'
                            ? 'Confirm deactivate'
                            : 'Confirm activate'
                        }
                        onPress={() =>
                          confirmCustomerStatusChange(dialog.customer)
                        }
                        variant={
                          dialog.customer.status === 'Active'
                            ? 'danger'
                            : 'primary'
                        }
                      />
                    </View>
                  </>
                )}
                {dialog?.kind === 'technician-details' && (
                  <>
                    <DialogHeading
                      eyebrow="Technician application · demo"
                      onClose={closeDialog}
                      title={dialog.technician.fullName}
                    />
                    <View style={styles.dialogDetails}>
                      <DetailRow
                        label="Record ID"
                        value={dialog.technician.id}
                      />
                      <DetailRow
                        label="Specialty"
                        value={dialog.technician.specialty}
                      />
                      <DetailRow
                        label="Contact information"
                        value="Not included in demo data"
                      />
                      <DetailRow
                        label="Skills"
                        value={dialog.technician.skills.join(', ')}
                      />
                      <DetailRow
                        label="Experience"
                        value={`${dialog.technician.experienceYears} years`}
                      />
                      <DetailRow
                        label="Service area"
                        value={dialog.technician.location}
                      />
                      <DetailRow
                        label="Availability"
                        value={dialog.technician.availability}
                      />
                      <DetailRow
                        label="Verification status"
                        value={
                          verificationStatuses[dialog.technician.id] ??
                          'Pending verification'
                        }
                      />
                      <DetailRow
                        label="Account status"
                        value={
                          technicianAccountStatuses[dialog.technician.id] ??
                          'Active'
                        }
                      />
                      <DetailRow
                        label="Profile description"
                        value={dialog.technician.description}
                      />
                      <DetailRow
                        label="Services"
                        value={dialog.technician.services.join(', ')}
                      />
                      <DetailRow
                        label="Sample rating"
                        value={`${dialog.technician.rating}/5 · ${dialog.technician.reviewCount} demo reviews`}
                      />
                      <DetailRow
                        label="Sample completed jobs"
                        value={`${dialog.technician.completedJobs}`}
                      />
                      <DetailRow
                        label="Qualifications"
                        value="No qualification documents or details are included in this demo profile"
                      />
                      <DetailRow
                        label="Rejection reason"
                        value={
                          rejectionReasons[dialog.technician.id] ||
                          'None recorded'
                        }
                      />
                    </View>
                    {dialog.technician.reviews.map((review, index) => (
                      <View
                        key={`${review.reviewer}-${index}`}
                        style={styles.reviewCard}
                      >
                        <Text style={styles.reviewTitle}>
                          {review.reviewer} · {review.rating}/5 (sample)
                        </Text>
                        <Text style={styles.dialogNote}>{review.comment}</Text>
                      </View>
                    ))}
                    <Text style={styles.dialogNote}>
                      Verification, account status, and profile edits are
                      temporary demo actions and do not verify a real person.
                    </Text>
                    <View style={styles.dialogActions}>
                      <DialogAction
                        label="Edit profile"
                        onPress={() => openTechnicianEdit(dialog.technician)}
                        variant="secondary"
                      />
                      <DialogAction
                        label="Approve application"
                        onPress={() =>
                          openDialog({
                            kind: 'technician-approve',
                            technician: dialog.technician,
                          })
                        }
                        variant="primary"
                      />
                      <DialogAction
                        label="Reject application"
                        onPress={() => {
                          setRejectionReason('');
                          openDialog({
                            kind: 'technician-reject',
                            technician: dialog.technician,
                          });
                        }}
                        variant="danger"
                      />
                      <DialogAction
                        label={
                          (technicianAccountStatuses[dialog.technician.id] ??
                            'Active') === 'Active'
                            ? 'Suspend account'
                            : 'Reactivate account'
                        }
                        onPress={() =>
                          openDialog({
                            kind: 'technician-status',
                            technician: dialog.technician,
                          })
                        }
                        variant="secondary"
                      />
                    </View>
                  </>
                )}
                {dialog?.kind === 'technician-edit' && (
                  <>
                    <DialogHeading
                      eyebrow="Edit demo profile"
                      onClose={closeDialog}
                      title={dialog.technician.fullName}
                    />
                    <Text style={styles.dialogLabel}>
                      Skills (separate with commas)
                    </Text>
                    <TextInput
                      accessibilityLabel="Technician skills"
                      multiline
                      onChangeText={setEditSkills}
                      placeholder="Enter skills separated by commas"
                      placeholderTextColor={colors.slate400}
                      style={[styles.dialogInput, styles.dialogInputMultiline]}
                      value={editSkills}
                    />
                    <Text style={styles.dialogLabel}>Service area</Text>
                    <TextInput
                      accessibilityLabel="Technician service area"
                      onChangeText={setEditServiceArea}
                      placeholder="Enter service area"
                      placeholderTextColor={colors.slate400}
                      style={styles.dialogInput}
                      value={editServiceArea}
                    />
                    <Text style={styles.dialogLabel}>Availability</Text>
                    <View style={styles.availabilityOptions}>
                      {availabilityOptions.map((availability) => (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityState={{
                            selected: editAvailability === availability,
                          }}
                          key={availability}
                          onPress={() => setEditAvailability(availability)}
                          style={[
                            styles.availabilityOption,
                            editAvailability === availability &&
                              styles.availabilityOptionSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.filterChipText,
                              editAvailability === availability &&
                                styles.filterChipTextSelected,
                            ]}
                          >
                            {availability}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                    {dialogError !== '' && (
                      <Text accessibilityLiveRegion="polite" style={styles.dialogError}>
                        {dialogError}
                      </Text>
                    )}
                    <Text style={styles.dialogNote}>
                      Changes apply only to this in-memory demo profile.
                    </Text>
                    <View style={styles.dialogActions}>
                      <DialogAction
                        label="Cancel"
                        onPress={closeDialog}
                        variant="secondary"
                      />
                      <DialogAction
                        label="Save demo profile"
                        onPress={saveTechnicianProfile}
                        variant="primary"
                      />
                    </View>
                  </>
                )}
                {dialog?.kind === 'technician-approve' && (
                  <>
                    <DialogHeading
                      eyebrow="Confirm demo action"
                      onClose={closeDialog}
                      title="Approve application?"
                    />
                    <Text style={styles.dialogBody}>
                      Mark {dialog.technician.fullName} as Verified (demo)?
                      This changes only the local verification status.
                    </Text>
                    <View style={styles.dialogActions}>
                      <DialogAction
                        label="Cancel"
                        onPress={closeDialog}
                        variant="secondary"
                      />
                      <DialogAction
                        label="Confirm approval"
                        onPress={() =>
                          confirmTechnicianApproval(dialog.technician)
                        }
                        variant="primary"
                      />
                    </View>
                  </>
                )}
                {dialog?.kind === 'technician-reject' && (
                  <>
                    <DialogHeading
                      eyebrow="Application decision · demo"
                      onClose={closeDialog}
                      title="Reject application?"
                    />
                    <Text style={styles.dialogLabel}>
                      Rejection reason (required)
                    </Text>
                    <TextInput
                      accessibilityLabel="Rejection reason"
                      multiline
                      onChangeText={setRejectionReason}
                      placeholder="Enter a reason for this demo rejection"
                      placeholderTextColor={colors.slate400}
                      style={[styles.dialogInput, styles.dialogInputMultiline]}
                      value={rejectionReason}
                    />
                    {dialogError !== '' && (
                      <Text accessibilityLiveRegion="polite" style={styles.dialogError}>
                        {dialogError}
                      </Text>
                    )}
                    <Text style={styles.dialogNote}>
                      The reason and rejected status are kept only in temporary
                      frontend state. No external verification occurs.
                    </Text>
                    <View style={styles.dialogActions}>
                      <DialogAction
                        label="Cancel"
                        onPress={closeDialog}
                        variant="secondary"
                      />
                      <DialogAction
                        label="Confirm rejection"
                        onPress={() =>
                          confirmTechnicianRejection(dialog.technician)
                        }
                        variant="danger"
                      />
                    </View>
                  </>
                )}
                {dialog?.kind === 'technician-status' && (
                  <>
                    <DialogHeading
                      eyebrow="Confirm demo action"
                      onClose={closeDialog}
                      title={
                        (technicianAccountStatuses[dialog.technician.id] ??
                          'Active') === 'Active'
                          ? 'Suspend technician account?'
                          : 'Reactivate technician account?'
                      }
                    />
                    <Text style={styles.dialogBody}>
                      {(technicianAccountStatuses[dialog.technician.id] ??
                        'Active') === 'Active'
                        ? `Suspend ${dialog.technician.fullName} in this local demo?`
                        : `Reactivate ${dialog.technician.fullName} in this local demo?`}
                      {' '}Verification status remains separate and unchanged.
                    </Text>
                    <View style={styles.dialogActions}>
                      <DialogAction
                        label="Cancel"
                        onPress={closeDialog}
                        variant="secondary"
                      />
                      <DialogAction
                        label={
                          (technicianAccountStatuses[dialog.technician.id] ??
                            'Active') === 'Active'
                            ? 'Confirm suspension'
                            : 'Confirm reactivation'
                        }
                        onPress={() =>
                          confirmTechnicianAccountChange(dialog.technician)
                        }
                        variant={
                          (technicianAccountStatuses[dialog.technician.id] ??
                            'Active') === 'Active'
                            ? 'danger'
                            : 'primary'
                        }
                      />
                    </View>
                  </>
                )}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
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
  const styles = useThemedStyles(baseStyles);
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
  background: '#F6F4EF',
  navy: '#193B4F',
  teal: '#177C73',
  orange: '#D67843',
  white: '#FFFFFF',
  border: '#E4E0D7',
  paleLavender: '#FFF1E7',
  paleTeal: '#E8F4F1',
  slate100: '#F1F5F9',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  green: '#166534',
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
    maxWidth: 1200,
    paddingTop: 16,
    width: '100%',
  },
  containerWide: {
    paddingTop: 24,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  brandCluster: {
    alignItems: 'center',
    flexDirection: 'row',
    flexGrow: 1,
    minWidth: 210,
  },
  brandMark: {
    alignItems: 'center',
    backgroundColor: colors.orange,
    borderRadius: 12,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  brandMarkText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  brandCopy: {
    marginLeft: 10,
  },
  brandTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '900',
  },
  brandSubtitle: {
    color: colors.slate500,
    fontSize: 10,
    marginTop: 2,
  },
  headerActions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  headerButtonPrimary: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
  },
  headerButtonText: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '800',
  },
  headerButtonPrimaryText: {
    color: colors.white,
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
    color: colors.orange,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  eyebrow: {
    color: colors.orange,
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
  heroHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  heroCopy: {
    flex: 1,
    minWidth: 240,
  },
  disclaimer: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderLeftColor: colors.orange,
    borderRadius: 13,
    borderWidth: 1,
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
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  sectionButtonSelected: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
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
  managementNote: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 15,
    marginBottom: 6,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statsGridWide: {
    justifyContent: 'space-between',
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
  statCardWide: {
    flexBasis: '18%',
    minWidth: 145,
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
    backgroundColor: colors.orange,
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
  overviewPanels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 5,
  },
  overviewPanel: {
    flexBasis: '48%',
    flexGrow: 1,
    minWidth: 260,
  },
  quickAccess: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    padding: 13,
  },
  quickLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 9,
  },
  quickLink: {
    backgroundColor: colors.paleTeal,
    borderRadius: 9,
    justifyContent: 'center',
    minHeight: 38,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  quickLinkText: {
    color: colors.teal,
    fontSize: 10,
    fontWeight: '800',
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
    borderRadius: 15,
    borderWidth: 1,
    elevation: 1,
    marginBottom: 10,
    padding: 13,
    shadowColor: '#223344',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 7,
  },
  recordGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  recordGridCard: {
    flexBasis: '48%',
    flexGrow: 1,
    marginBottom: 0,
    minWidth: 260,
  },
  table: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    overflow: 'hidden',
  },
  tableRow: {
    alignItems: 'stretch',
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  tableHeader: {
    backgroundColor: colors.paleLavender,
    borderBottomWidth: 0,
  },
  tableHeading: {
    color: colors.orange,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.4,
    minWidth: 0,
    textTransform: 'uppercase',
  },
  tableCell: {
    justifyContent: 'center',
    minWidth: 0,
  },
  tableIdentity: {
    alignItems: 'center',
    flexDirection: 'row',
    minWidth: 0,
  },
  tableIdentityInfo: {
    flex: 1,
    marginLeft: 8,
    minWidth: 0,
  },
  tableAvatar: {
    height: 34,
    width: 34,
  },
  tableText: {
    color: colors.slate600,
    flexShrink: 1,
    fontSize: 10,
    lineHeight: 15,
    minWidth: 0,
  },
  tableMeta: {
    color: colors.slate500,
    flexShrink: 1,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 3,
    minWidth: 0,
  },
  tableActions: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  tableStatus: {
    minWidth: 0,
  },
  recordHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  technicianStatuses: {
    alignItems: 'flex-start',
    gap: 3,
    marginLeft: 4,
  },
  statusCaption: {
    color: colors.slate500,
    fontSize: 8,
    fontWeight: '700',
    marginTop: 2,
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
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(11, 18, 32, 0.68)',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  modalAvoider: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    maxHeight: '96%',
    maxWidth: 640,
    padding: 16,
    width: '100%',
  },
  dialogHeading: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dialogHeadingCopy: {
    flex: 1,
    minWidth: 0,
  },
  dialogEyebrow: {
    color: colors.orange,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  dialogTitle: {
    color: colors.navy,
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 25,
    marginTop: 4,
  },
  dialogCloseButton: {
    alignItems: 'center',
    backgroundColor: colors.slate100,
    borderRadius: 20,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  dialogCloseText: {
    color: colors.navy,
    fontSize: 23,
    lineHeight: 26,
  },
  dialogDetails: {
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 4,
    paddingTop: 4,
  },
  detailRow: {
    alignItems: 'flex-start',
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 9,
  },
  detailLabel: {
    color: colors.slate500,
    flexBasis: '36%',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 15,
  },
  detailValue: {
    color: colors.navy,
    flex: 1,
    fontSize: 10,
    lineHeight: 15,
    minWidth: 0,
  },
  dialogBody: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 19,
  },
  dialogNote: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 8,
  },
  reviewCard: {
    backgroundColor: colors.slate100,
    borderRadius: 10,
    marginTop: 8,
    padding: 10,
  },
  reviewTitle: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '800',
  },
  dialogLabel: {
    color: colors.navy,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 10,
  },
  dialogInput: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.navy,
    fontSize: 12,
    minHeight: 44,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  dialogInputMultiline: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  availabilityOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  availabilityOption: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  availabilityOptionSelected: {
    backgroundColor: colors.paleTeal,
    borderColor: colors.teal,
  },
  dialogError: {
    color: colors.red,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 7,
  },
  dialogActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'flex-end',
    marginTop: 15,
  },
  dialogAction: {
    alignItems: 'center',
    borderRadius: 10,
    justifyContent: 'center',
    minHeight: 42,
    minWidth: 100,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  dialogAction_primary: {
    backgroundColor: colors.orange,
  },
  dialogAction_danger: {
    backgroundColor: '#FEF2F2',
  },
  dialogAction_secondary: {
    backgroundColor: colors.slate100,
    borderColor: colors.border,
    borderWidth: 1,
  },
  dialogActionDisabled: {
    opacity: 0.55,
  },
  dialogActionText: {
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
  dialogActionText_primary: {
    color: colors.white,
  },
  dialogActionText_danger: {
    color: colors.red,
  },
  dialogActionText_secondary: {
    color: colors.navy,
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
