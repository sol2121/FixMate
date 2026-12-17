import { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  DEMO_PLATFORM_COMMISSION_RATE,
  demoCustomers,
  type DemoTransaction,
} from '../data/demoAdminData';
import type {
  BilingualText,
  ComplaintStatus,
  DemoComplaint,
  DemoComplaintUpdate,
} from '../data/demoComplaints';
import type { DemoServiceRequest } from '../data/demoServiceRequests';
import { demoTechnicians } from '../data/demoTechnicians';

type Language = 'en' | 'am';
type PaymentStatus = 'Pending' | 'Successful' | 'Failed' | 'Cancelled';
type ComplaintFilter = 'All' | ComplaintStatus;
type PaymentFilter = 'All' | PaymentStatus;

type AdminComplaintPaymentManagementProps = {
  complaints: DemoComplaint[];
  requests: DemoServiceRequest[];
  transactions: DemoTransaction[];
  onUpdateComplaint: (
    complaintId: string,
    update: DemoComplaintUpdate,
  ) => void;
};

const copy = {
  en: {
    screenTitle: 'Screen 6 · Complaints & Payments',
    screenDescription:
      'Review fictional complaint scenarios and simulated payment history.',
    language: 'Language',
    english: 'English',
    amharic: 'አማርኛ',
    demoNotice:
      'Fictional demo data only. No customer was contacted, no payment was processed, and complaint responses are not sent.',
    complaintTab: 'Complaint Management',
    paymentTab: 'Payment Management',
    complaintsTitle: 'Customer complaints',
    complaintsDescription:
      'Demo complaints link to sample service requests for review.',
    searchComplaints: 'Search complaint, customer or request',
    complaintFilters: 'Filter complaints by status',
    paymentFilters: 'Filter payment history by status',
    searchPayments: 'Search transaction, customer or request',
    all: 'All',
    pending: 'Pending',
    underReview: 'Under Review',
    resolved: 'Resolved',
    rejected: 'Rejected',
    successful: 'Successful',
    failed: 'Failed',
    cancelled: 'Cancelled',
    noComplaints: 'No complaints match this status.',
    noPayments: 'No payment scenarios match this status.',
    noFailed:
      'No failed-payment examples exist in the current fictional demo history.',
    details: 'View details',
    hideDetails: 'Hide details',
    complaintDetails: 'Complaint details',
    customer: 'Customer',
    customerEmail: 'Email',
    customerLocation: 'Location',
    relatedRequest: 'Related service request',
    requestId: 'Request ID',
    requestTitle: 'Request',
    requestCategory: 'Category',
    requestStatus: 'Request status',
    requestDate: 'Request date',
    preferredDate: 'Preferred service date',
    requestLocation: 'Service area',
    unavailable: 'Related request is unavailable in this demo.',
    status: 'Complaint status',
    updateStatus: 'Set complaint status',
    adminResponse: 'Admin response',
    savedAdminResponse: 'Saved admin response',
    responsePlaceholder: 'Write a demo response in the selected language...',
    saveResponse: 'Save response',
    responseSaved: 'Response saved in this app session only; nothing was sent.',
    responseRequired: 'Enter a response before saving.',
    statusUpdated: 'Complaint status updated in this app session only.',
    fictionalResponse:
      'Responses are local demo notes; they are not sent to the customer.',
    complaintId: 'Complaint ID',
    submitted: 'Submitted',
    paymentHistory: 'Payment history',
    paymentHistoryDescription:
      'All entries are fictional scenarios, not actual transactions.',
    transactionId: 'Transaction ID',
    paymentDate: 'Payment date',
    notProcessed: 'Not processed; no payment date',
    transactionAmount: 'Service amount',
commission: 'Platform commission (2%)',
totalPayment: 'Total payment',
    customerInfo: 'Customer information',
    technicianInfo: 'Technician information',
    technician: 'Technician',
    unassigned: 'Unassigned in this sample',
    serviceRequest: 'Service request',
    viewRequest: 'View related service request',
    hideRequest: 'Hide related service request',
    transactionNote:
      '“Successful” identifies a simulated demo record only. No money was charged, transferred, or settled.',
    cancelledNote:
      'This row is a fictional cancellation scenario, not a failed payment; no payment was processed.',
    noCommission: 'No commission on this demo status',
    summaryHistory: 'History examples',
    summarySuccessful: 'Simulated successful amount',
    summaryCommission: 'Estimated commission (2%)',
    summaryFailed: 'Failed examples',
    demoDateNote: 'Dates are fictional scenario dates.',
  },
  am: {
    screenTitle: 'ስክሪን 6 · ቅሬታዎችና ክፍያዎች',
    screenDescription:
      'ልብ ወለድ የቅሬታ ማሳያዎችንና የማስመሰያ የክፍያ ታሪክን ይመልከቱ።',
    language: 'ቋንቋ',
    english: 'English',
    amharic: 'አማርኛ',
    demoNotice:
      'ልብ ወለድ የማሳያ ውሂብ ብቻ። ምንም ደንበኛ አልተገናኘም፣ ክፍያ አልተፈጸመም፣ የቅሬታ ምላሾችም አይላኩም።',
    complaintTab: 'የቅሬታ አስተዳደር',
    paymentTab: 'የክፍያ አስተዳደር',
    complaintsTitle: 'የደንበኛ ቅሬታዎች',
    complaintsDescription:
      'የማሳያ ቅሬታዎች ለግምገማ ከናሙና የአገልግሎት ጥያቄዎች ጋር ተያይዘዋል።',
    searchComplaints: 'በቅሬታ፣ በደንበኛ ወይም በጥያቄ ይፈልጉ',
    complaintFilters: 'ቅሬታዎችን በሁኔታ አጣራ',
    paymentFilters: 'የክፍያ ታሪክን በሁኔታ አጣራ',
    searchPayments: 'በግብይት፣ በደንበኛ ወይም በጥያቄ ይፈልጉ',
    all: 'ሁሉም',
    pending: 'በመጠባበቅ ላይ',
    underReview: 'በግምገማ ላይ',
    resolved: 'የተፈታ',
    rejected: 'ውድቅ የተደረገ',
    successful: 'የተሳካ',
    failed: 'ያልተሳካ',
    cancelled: 'የተሰረዘ',
    noComplaints: 'ከዚህ ሁኔታ ጋር የሚዛመድ ቅሬታ የለም።',
    noPayments: 'ከዚህ ሁኔታ ጋር የሚዛመድ የክፍያ ማሳያ የለም።',
    noFailed: 'በአሁኑ ልብ ወለድ የማሳያ ታሪክ ውስጥ ያልተሳካ የክፍያ ምሳሌ የለም።',
    details: 'ዝርዝር አሳይ',
    hideDetails: 'ዝርዝር ደብቅ',
    complaintDetails: 'የቅሬታ ዝርዝር',
    customer: 'ደንበኛ',
    customerEmail: 'ኢሜይል',
    customerLocation: 'አካባቢ',
    relatedRequest: 'ተዛማጅ የአገልግሎት ጥያቄ',
    requestId: 'የጥያቄ መለያ',
    requestTitle: 'ጥያቄ',
    requestCategory: 'ክፍል',
    requestStatus: 'የጥያቄ ሁኔታ',
    requestDate: 'የጥያቄ ቀን',
    preferredDate: 'የተመረጠ የአገልግሎት ቀን',
    requestLocation: 'የአገልግሎት አካባቢ',
    unavailable: 'ተዛማጅ ጥያቄው በዚህ ማሳያ ውስጥ አይገኝም።',
    status: 'የቅሬታ ሁኔታ',
    updateStatus: 'የቅሬታ ሁኔታን ያዘምኑ',
    adminResponse: 'የአስተዳዳሪ ምላሽ',
    savedAdminResponse: 'የተቀመጠ የአስተዳዳሪ ምላሽ',
    responsePlaceholder: 'በተመረጠው ቋንቋ የማሳያ ምላሽ ይጻፉ...',
    saveResponse: 'ምላሽ አስቀምጥ',
    responseSaved: 'ምላሹ በዚህ የመተግበሪያ ክፍለ ጊዜ ብቻ ተቀምጧል፤ ምንም አልተላከም።',
    responseRequired: 'ከማስቀመጥዎ በፊት ምላሽ ያስገቡ።',
    statusUpdated: 'የቅሬታ ሁኔታ በዚህ የመተግበሪያ ክፍለ ጊዜ ብቻ ተዘምኗል።',
    fictionalResponse: 'ምላሾች በመተግበሪያው ውስጥ የማሳያ ማስታወሻዎች ናቸው፤ ለደንበኛ አይላኩም።',
    complaintId: 'የቅሬታ መለያ',
    submitted: 'የቀረበበት ቀን',
    paymentHistory: 'የክፍያ ታሪክ',
    paymentHistoryDescription: 'ሁሉም መዝገቦች ልብ ወለድ ማሳያዎች ናቸው፤ እውነተኛ ግብይቶች አይደሉም።',
    transactionId: 'የግብይት መለያ',
    paymentDate: 'የክፍያ ቀን',
    notProcessed: 'አልተከናወነም፤ የክፍያ ቀን የለም',
   transactionAmount: 'የአገልግሎት መጠን',
commission: 'የመድረክ ኮሚሽን (2%)',
totalPayment: 'ጠቅላላ ክፍያ',
    customerInfo: 'የደንበኛ መረጃ',
    technicianInfo: 'የቴክኒሻን መረጃ',
    technician: 'ቴክኒሻን',
    unassigned: 'በዚህ ናሙና ያልተመደበ',
    serviceRequest: 'የአገልግሎት ጥያቄ',
    viewRequest: 'ተዛማጅ የአገልግሎት ጥያቄን አሳይ',
    hideRequest: 'ተዛማጅ የአገልግሎት ጥያቄን ደብቅ',
    transactionNote:
      '“የተሳካ” የሚለው የማሳያ መዝገብን ብቻ ያመለክታል። ገንዘብ አልተከፈለም፣ አልተላለፈም ወይም አልተጠናቀቀም።',
    cancelledNote:
      'ይህ ልብ ወለድ የመሰረዝ ማሳያ ነው፤ ያልተሳካ ክፍያ አይደለም፣ ክፍያም አልተከናወነም።',
    noCommission: 'በዚህ የማሳያ ሁኔታ ኮሚሽን የለም',
    summaryHistory: 'የታሪክ ማሳያዎች',
    summarySuccessful: 'የተመሳሰለ የስኬት መጠን',
    summaryCommission: 'የኮሚሽን ግምት (2%)',
    summaryFailed: 'ያልተሳኩ ማሳያዎች',
    demoDateNote: 'ቀኖቹ ልብ ወለድ የማሳያ ቀኖች ናቸው።',
  },
} as const;

function getComplaintStatusLabel(status: ComplaintStatus, language: Language) {
  switch (status) {
    case 'Pending':
      return copy[language].pending;
    case 'Under Review':
      return copy[language].underReview;
    case 'Resolved':
      return copy[language].resolved;
    case 'Rejected':
      return copy[language].rejected;
  }
}

function getPaymentStatus(
  status: DemoTransaction['paymentStatus'],
): PaymentStatus {
  if (status === 'Simulated success') return 'Successful';
  if (status === 'Not processed') return 'Pending';
  return 'Cancelled';
}

function getPaymentStatusLabel(status: PaymentStatus, language: Language) {
  switch (status) {
    case 'Pending':
      return copy[language].pending;
    case 'Successful':
      return copy[language].successful;
    case 'Failed':
      return copy[language].failed;
    case 'Cancelled':
      return copy[language].cancelled;
  }
}

function formatAmount(amount: number) {
  return `ETB ${amount.toFixed(2)}`;
}

function statusStyle(status: ComplaintStatus | PaymentStatus) {
  if (status === 'Resolved' || status === 'Successful') {
    return styles.positiveBadge;
  }
  if (status === 'Rejected' || status === 'Failed' || status === 'Cancelled') {
    return styles.negativeBadge;
  }
  if (status === 'Under Review') return styles.reviewBadge;
  return styles.pendingBadge;
}

function StatusBadge({
  label,
  status,
}: {
  label: string;
  status: ComplaintStatus | PaymentStatus;
}) {
  return (
    <View style={[styles.statusBadge, statusStyle(status)]}>
      <Text style={styles.statusBadgeText}>{label}</Text>
    </View>
  );
}

function FilterButton({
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
      style={[styles.filterButton, selected && styles.filterButtonSelected]}
    >
      <Text
        style={[
          styles.filterButtonText,
          selected && styles.filterButtonTextSelected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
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

function SummaryCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
      {hint ? <Text style={styles.summaryHint}>{hint}</Text> : null}
    </View>
  );
}

export default function AdminComplaintPaymentManagement({
  complaints,
  requests,
  transactions,
  onUpdateComplaint,
}: AdminComplaintPaymentManagementProps) {
  const [language, setLanguage] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<'complaints' | 'payments'>(
    'complaints',
  );
  const [complaintFilter, setComplaintFilter] =
    useState<ComplaintFilter>('All');
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('All');
  const [complaintSearch, setComplaintSearch] = useState('');
  const [paymentSearch, setPaymentSearch] = useState('');
  const [expandedComplaintId, setExpandedComplaintId] = useState<string | null>(
    null,
  );
  const [expandedPaymentId, setExpandedPaymentId] = useState<string | null>(
    null,
  );
  const [responseDrafts, setResponseDrafts] = useState<
    Record<string, BilingualText>
  >({});
  const [feedback, setFeedback] = useState('');
  const labels = copy[language];
  const filteredComplaints = useMemo(() => {
    const query = complaintSearch.trim().toLocaleLowerCase();
    return complaints.filter(
      (complaint) =>
        (complaintFilter === 'All' ||
          complaint.status === complaintFilter) &&
        (query === '' ||
        [
          complaint.id,
          complaint.requestId,
          complaint.subject[language],
          demoCustomers.find(({ id }) => id === complaint.customerId)?.fullName,
          demoCustomers.find(({ id }) => id === complaint.customerId)?.email,
        ].some((value) =>
          value?.toLocaleLowerCase().includes(query),
        )),
    );
  }, [complaintFilter, complaintSearch, complaints, language]);

  const paymentRecords = useMemo(
    () =>
      transactions.map((transaction) => {
        const request = requests.find(({ id }) => id === transaction.requestId);
        const customer = demoCustomers.find(
          ({ id }) => id === transaction.customerId,
        );
        const technician = demoTechnicians.find(
          ({ id }) => id === transaction.technicianId,
        );
        const status = getPaymentStatus(transaction.paymentStatus);
        return { transaction, request, customer, technician, status };
      }),
    [requests, transactions],
  );
  const filteredPaymentRecords = paymentRecords.filter(
    ({ transaction, request, customer, technician, status }) => {
      const statusMatches =
        paymentFilter === 'All' || paymentFilter === status;
      const query = paymentSearch.trim().toLocaleLowerCase();
      const searchMatches =
        query === '' ||
        [
          transaction.id,
          transaction.requestId,
          status,
          customer?.fullName,
          customer?.email,
          technician?.fullName,
          request?.problemTitle,
          request?.category,
        ].some((value) => value?.toLocaleLowerCase().includes(query));
      return statusMatches && searchMatches;
    },
  );
  const simulatedSuccessfulAmount = transactions
    .filter(({ paymentStatus }) => paymentStatus === 'Simulated success')
    .reduce((sum, { serviceAmount }) => sum + serviceAmount, 0);
  const eligibleCommissionTransactions = paymentRecords.filter(
    ({ status, request }) =>
      status === 'Successful' && request?.status === 'Completed',
  );
  const estimatedCommission =
    eligibleCommissionTransactions.reduce(
      (sum, { transaction }) =>
        sum +
        Math.round(
          transaction.serviceAmount * DEMO_PLATFORM_COMMISSION_RATE * 100,
        ) / 100,
      0,
    );
  const complaintStatuses: ComplaintFilter[] = [
    'All',
    'Pending',
    'Under Review',
    'Resolved',
    'Rejected',
  ];
  const paymentStatuses: PaymentFilter[] = [
    'All',
    'Pending',
    'Successful',
    'Failed',
    'Cancelled',
  ];

  const saveResponse = (complaint: DemoComplaint) => {
    const response = responseDrafts[complaint.id] ?? complaint.adminResponse;
    if (!response[language].trim()) {
      setFeedback(labels.responseRequired);
      return;
    }
    onUpdateComplaint(complaint.id, { adminResponse: response });
    setResponseDrafts((current) => {
      const next = { ...current };
      delete next[complaint.id];
      return next;
    });
    setFeedback(labels.responseSaved);
  };

  const getCustomer = (complaint: DemoComplaint) =>
    demoCustomers.find(({ id }) => id === complaint.customerId);

  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <View style={styles.headingCopy}>
          <Text style={styles.screenTitle}>{labels.screenTitle}</Text>
          <Text style={styles.screenDescription}>
            {labels.screenDescription}
          </Text>
        </View>
        <View style={styles.languageButtons}>
          {(['en', 'am'] as const).map((value) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                value === 'en' ? 'Switch to English' : 'Switch to Amharic'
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

      <View style={styles.demoNotice}>
        <Text style={styles.demoNoticeTitle}>DEMO · ማሳያ</Text>
        <Text style={styles.demoNoticeText}>{labels.demoNotice}</Text>
      </View>

      <View style={styles.tabRow}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'complaints' }}
          onPress={() => {
            setActiveTab('complaints');
            setFeedback('');
          }}
          style={[
            styles.tabButton,
            activeTab === 'complaints' && styles.tabButtonSelected,
          ]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'complaints' && styles.tabTextSelected,
            ]}
          >
            {labels.complaintTab}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'payments' }}
          onPress={() => {
            setActiveTab('payments');
            setFeedback('');
          }}
          style={[
            styles.tabButton,
            activeTab === 'payments' && styles.tabButtonSelected,
          ]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'payments' && styles.tabTextSelected,
            ]}
          >
            {labels.paymentTab}
          </Text>
        </Pressable>
      </View>

      {feedback !== '' && (
        <View accessibilityLiveRegion="polite" style={styles.feedbackBox}>
          <Text style={styles.feedbackText}>{feedback}</Text>
        </View>
      )}

      {activeTab === 'complaints' ? (
        <>
          <Text style={styles.sectionTitle}>{labels.complaintsTitle}</Text>
          <Text style={styles.sectionDescription}>
            {labels.complaintsDescription}
          </Text>
          <TextInput
            accessibilityLabel={labels.searchComplaints}
            onChangeText={setComplaintSearch}
            placeholder={labels.searchComplaints}
            placeholderTextColor={colors.slate400}
            style={styles.searchInput}
            value={complaintSearch}
          />
          <Text style={styles.filterHeading}>{labels.complaintFilters}</Text>
          <View style={styles.filterRow}>
            {complaintStatuses.map((status) => (
              <FilterButton
                key={status}
                label={
                  status === 'All'
                    ? labels.all
                    : getComplaintStatusLabel(status, language)
                }
                selected={complaintFilter === status}
                onPress={() => setComplaintFilter(status)}
              />
            ))}
          </View>
          {filteredComplaints.length > 0 ? (
            filteredComplaints.map((complaint) => {
              const customer = getCustomer(complaint);
              const request = requests.find(
                ({ id }) => id === complaint.requestId,
              );
              const expanded = expandedComplaintId === complaint.id;
              const response =
                responseDrafts[complaint.id] ?? complaint.adminResponse;

              return (
                <View key={complaint.id} style={styles.recordCard}>
                  <View style={styles.recordHeader}>
                    <View style={styles.recordInfo}>
                      <Text style={styles.recordEyebrow}>
                        {labels.complaintId}: {complaint.id}
                      </Text>
                      <Text style={styles.recordTitle}>
                        {complaint.subject[language]}
                      </Text>
                      <Text style={styles.recordSubtitle}>
                        {customer?.fullName ?? labels.customer} ·{' '}
                        {labels.requestId}: {complaint.requestId}
                      </Text>
                      <Text style={styles.recordMeta}>
                        {labels.submitted}: {complaint.submittedAt}
                      </Text>
                    </View>
                    <StatusBadge
                      label={getComplaintStatusLabel(complaint.status, language)}
                      status={complaint.status}
                    />
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    onPress={() =>
                      setExpandedComplaintId(
                        expanded ? null : complaint.id,
                      )
                    }
                    style={styles.detailsButton}
                  >
                    <Text style={styles.detailsButtonText}>
                      {expanded ? labels.hideDetails : labels.details}
                    </Text>
                  </Pressable>

                  {expanded && (
                    <View style={styles.expandedPanel}>
                      <Text style={styles.panelTitle}>
                        {labels.complaintDetails}
                      </Text>
                      <Text style={styles.bodyText}>
                        {complaint.details[language]}
                      </Text>

                      <Text style={styles.panelTitle}>{labels.customer}</Text>
                      <DetailRow
                        label={labels.customer}
                        value={customer?.fullName ?? labels.unavailable}
                      />
                      <DetailRow
                        label={labels.customerEmail}
                        value={customer?.email ?? labels.unavailable}
                      />
                      <DetailRow
                        label={labels.customerLocation}
                        value={customer?.location ?? labels.unavailable}
                      />

                      <Text style={styles.panelTitle}>
                        {labels.relatedRequest}
                      </Text>
                      {request ? (
                        <>
                          <DetailRow label={labels.requestId} value={request.id} />
                          <DetailRow
                            label={labels.requestTitle}
                            value={request.problemTitle}
                          />
                          <DetailRow
                            label={labels.requestCategory}
                            value={request.category}
                          />
                          <DetailRow
                            label={labels.requestStatus}
                            value={request.status}
                          />
                          <DetailRow
                            label={labels.requestDate}
                            value={request.requestDate}
                          />
                          <DetailRow
                            label={labels.preferredDate}
                            value={request.preferredServiceDate}
                          />
                          <DetailRow
                            label={labels.requestLocation}
                            value={request.location}
                          />
                          <Text style={styles.bodyText}>
                            {request.description}
                          </Text>
                        </>
                      ) : (
                        <Text style={styles.bodyText}>{labels.unavailable}</Text>
                      )}

                      <Text style={styles.panelTitle}>
                        {labels.updateStatus}
                      </Text>
                      <View style={styles.statusOptions}>
                        {(
                          [
                            'Pending',
                            'Under Review',
                            'Resolved',
                            'Rejected',
                          ] as const
                        ).map((status) => (
                          <FilterButton
                            key={status}
                            label={getComplaintStatusLabel(status, language)}
                            selected={complaint.status === status}
                            onPress={() => {
                              onUpdateComplaint(complaint.id, { status });
                              setFeedback(labels.statusUpdated);
                            }}
                          />
                        ))}
                      </View>

                      <Text style={styles.panelTitle}>{labels.adminResponse}</Text>
                      <TextInput
                        accessibilityLabel={labels.adminResponse}
                        multiline
                        onChangeText={(value) =>
                          setResponseDrafts((current) => ({
                            ...current,
                            [complaint.id]: { ...response, [language]: value },
                          }))
                        }
                        placeholder={labels.responsePlaceholder}
                        placeholderTextColor={colors.slate400}
                        style={styles.responseInput}
                        value={response[language]}
                      />
                     <Pressable
  accessibilityRole="button"
  onPress={() => saveResponse(complaint)}
  style={styles.primaryButton}
>
  <Text style={styles.primaryButtonText}>
    {labels.saveResponse}
  </Text>
</Pressable>

{complaint.adminResponse[language].trim() !== '' && (
  <View style={styles.savedResponseBox}>
    <Text style={styles.panelTitle}>
      {labels.savedAdminResponse}
    </Text>
    <Text style={styles.savedResponseText}>
      {complaint.adminResponse[language]}
    </Text>
  </View>
)}
                      <Text style={styles.disclaimerText}>
                        {labels.fictionalResponse}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>{labels.noComplaints}</Text>
            </View>
          )}
        </>
      ) : (
        <>
          <Text style={styles.sectionTitle}>{labels.paymentHistory}</Text>
          <Text style={styles.sectionDescription}>
            {labels.paymentHistoryDescription}
          </Text>
          <View style={styles.summaryGrid}>
            <SummaryCard
              label={labels.summaryHistory}
              value={transactions.length}
            />
            <SummaryCard
              label={labels.summarySuccessful}
              value={formatAmount(simulatedSuccessfulAmount)}
              hint={labels.transactionNote}
            />
            <SummaryCard
              label={labels.summaryCommission}
              value={formatAmount(estimatedCommission)}
              hint={labels.demoDateNote}
            />
            <SummaryCard
              label={labels.summaryFailed}
              value={
                paymentRecords.filter(({ status }) => status === 'Failed')
                  .length
              }
              hint={labels.noFailed}
            />
          </View>

          <Text style={styles.filterHeading}>{labels.paymentFilters}</Text>
          <View style={styles.filterRow}>
            {paymentStatuses.map((status) => (
              <FilterButton
                key={status}
                label={
                  status === 'All'
                    ? labels.all
                    : getPaymentStatusLabel(status, language)
                }
                selected={paymentFilter === status}
                onPress={() => setPaymentFilter(status)}
              />
            ))}
          </View>
          <TextInput
            accessibilityLabel={labels.searchPayments}
            onChangeText={setPaymentSearch}
            placeholder={labels.searchPayments}
            placeholderTextColor={colors.slate400}
            style={styles.searchInput}
            value={paymentSearch}
          />

          {filteredPaymentRecords.length > 0 ? (
            filteredPaymentRecords.map(
              ({ transaction, request, customer, technician, status }) => {
                const expanded = expandedPaymentId === transaction.id;
                const isCommissionEligible =
                  status === 'Successful' && request?.status === 'Completed';
                const commission = isCommissionEligible
                  ? Math.round(
                      transaction.serviceAmount *
                        DEMO_PLATFORM_COMMISSION_RATE *
                        100,
                    ) / 100
                  : 0;
                const totalPayment = transaction.serviceAmount + commission;
                const statusNote =
                  status === 'Successful'
                    ? labels.transactionNote
                    : status === 'Cancelled'
                      ? labels.cancelledNote
                      : status === 'Pending'
                        ? labels.notProcessed
                        : labels.noFailed;
                return (
                  <View key={transaction.id} style={styles.recordCard}>
                    <View style={styles.recordHeader}>
                      <View style={styles.recordInfo}>
                        <Text style={styles.recordEyebrow}>
                          {labels.transactionId}: {transaction.id}
                        </Text>
                        <Text style={styles.recordTitle}>
                          {request?.problemTitle ?? labels.unavailable}
                        </Text>
                        <Text style={styles.recordSubtitle}>
                          {labels.requestId}: {transaction.requestId}
                        </Text>
                      </View>
                      <StatusBadge
                        label={getPaymentStatusLabel(status, language)}
                        status={status}
                      />
                    </View>
                    <View style={styles.paymentDetails}>
                      <Text style={styles.paymentSectionTitle}>
                        {labels.customerInfo}
                      </Text>
                      <DetailRow
                        label={labels.customer}
                        value={customer?.fullName ?? labels.unavailable}
                      />
                      <DetailRow
                        label={labels.customerEmail}
                        value={customer?.email ?? labels.unavailable}
                      />
                      <Text style={styles.paymentSectionTitle}>
                        {labels.technicianInfo}
                      </Text>
                      <DetailRow
                        label={labels.technician}
                        value={technician?.fullName ?? labels.unassigned}
                      />
                      {technician && (
                        <>
                          <DetailRow
                            label={labels.requestCategory}
                            value={technician.specialty}
                          />
                          <DetailRow
                            label={labels.customerLocation}
                            value={technician.location}
                          />
                        </>
                      )}
                      <View style={styles.paymentDivider} />
                      <DetailRow
                        label={labels.transactionAmount}
                        value={formatAmount(transaction.serviceAmount)}
                      />
                      <DetailRow
                        label={labels.paymentDate}
                        value={transaction.paymentDate ?? labels.notProcessed}
                      />
                      <DetailRow
                        label={labels.commission}
                        value={
                          commission > 0
                            ? formatAmount(commission)
                            : labels.noCommission
                        }
                      />
                      {status === 'Successful' && (
  <DetailRow
    label={labels.totalPayment}
    value={formatAmount(totalPayment)}
  />
)}
                      <Text style={styles.demoRowNote}>{statusNote}</Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ expanded }}
                      onPress={() =>
                        setExpandedPaymentId(
                          expanded ? null : transaction.id,
                        )
                      }
                      style={styles.detailsButton}
                    >
                      <Text style={styles.detailsButtonText}>
                        {expanded ? labels.hideRequest : labels.viewRequest}
                      </Text>
                    </Pressable>
                    {expanded && (
                      <View style={styles.expandedPanel}>
                        <Text style={styles.panelTitle}>
                          {labels.serviceRequest}
                        </Text>
                        {request ? (
                          <>
                            <DetailRow
                              label={labels.requestTitle}
                              value={request.problemTitle}
                            />
                            <DetailRow
                              label={labels.requestCategory}
                              value={request.category}
                            />
                            <DetailRow
                              label={labels.requestStatus}
                              value={request.status}
                            />
                            <Text style={styles.bodyText}>
                              {request.description}
                            </Text>
                          </>
                        ) : (
                          <Text style={styles.bodyText}>
                            {labels.unavailable}
                          </Text>
                        )}
                      </View>
                    )}
                  </View>
                );
              },
            )
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                {paymentFilter === 'Failed' ? labels.noFailed : labels.noPayments}
              </Text>
            </View>
          )}
        </>
      )}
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
  green: '#166534',
  amber: '#9A5B13',
  red: '#B42318',
} as const;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  headingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headingCopy: {
    flex: 1,
    minWidth: 200,
  },
  screenTitle: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
  },
  screenDescription: {
    color: colors.slate600,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },
  languageButtons: {
    flexDirection: 'row',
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
    minWidth: 44,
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
  demoNotice: {
    backgroundColor: colors.paleLavender,
    borderRadius: 12,
    marginBottom: 11,
    padding: 11,
  },
  demoNoticeTitle: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '900',
  },
  demoNoticeText: {
    color: colors.slate600,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 4,
  },
  tabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 13,
  },
  tabButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    flexBasis: 140,
    flexGrow: 1,
    justifyContent: 'center',
    minHeight: 46,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  tabButtonSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  tabText: {
    color: colors.slate600,
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
  },
  tabTextSelected: {
    color: colors.white,
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  sectionDescription: {
    color: colors.slate600,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 4,
  },
  filterHeading: {
    color: colors.slate600,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 11,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 7,
  },
  filterButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 11,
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
  recordCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    marginTop: 10,
    padding: 12,
  },
  recordHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  recordInfo: {
    flex: 1,
    minWidth: 180,
  },
  recordEyebrow: {
    color: colors.teal,
    fontSize: 9,
    fontWeight: '800',
  },
  recordTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 17,
    marginTop: 4,
  },
  recordSubtitle: {
    color: colors.slate600,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  recordMeta: {
    color: colors.slate500,
    fontSize: 9,
    marginTop: 4,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  pendingBadge: {
    backgroundColor: '#FFF7ED',
  },
  reviewBadge: {
    backgroundColor: '#E0F2FE',
  },
  positiveBadge: {
    backgroundColor: '#DCFCE7',
  },
  negativeBadge: {
    backgroundColor: '#FEF2F2',
  },
  statusBadgeText: {
    color: colors.navy,
    fontSize: 9,
    fontWeight: '800',
  },
  detailsButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.slate100,
    borderRadius: 9,
    justifyContent: 'center',
    marginTop: 9,
    minHeight: 42,
    paddingHorizontal: 12,
  },
  detailsButtonText: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '800',
  },
  expandedPanel: {
    backgroundColor: colors.slate100,
    borderRadius: 10,
    marginTop: 10,
    padding: 11,
  },
  panelTitle: {
    color: colors.navy,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 5,
  },
  bodyText: {
    color: colors.slate600,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 4,
  },
  detailRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingVertical: 4,
  },
  detailLabel: {
    color: colors.slate500,
    flexBasis: 120,
    flexGrow: 1,
    fontSize: 9,
    fontWeight: '700',
  },
  detailValue: {
    color: colors.navy,
    flexBasis: 140,
    flexGrow: 2,
    fontSize: 10,
    lineHeight: 15,
  },
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  responseInput: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 9,
    borderWidth: 1,
    color: colors.navy,
    fontSize: 11,
    minHeight: 84,
    paddingHorizontal: 10,
    paddingVertical: 9,
    textAlignVertical: 'top',
    width: '100%',
  },
  savedResponseBox: {
  backgroundColor: colors.paleTeal,
  borderColor: colors.border,
  borderRadius: 9,
  borderWidth: 1,
  marginTop: 12,
  padding: 12,
},
savedResponseText: {
  color: colors.navy,
  fontSize: 12,
  lineHeight: 19,
  marginTop: 6,
},
  primaryButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.navy,
    borderRadius: 9,
    justifyContent: 'center',
    marginTop: 8,
    minHeight: 42,
    paddingHorizontal: 13,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '800',
  },
  disclaimerText: {
    color: colors.slate500,
    fontSize: 9,
    lineHeight: 15,
    marginTop: 7,
  },
  feedbackBox: {
    backgroundColor: colors.paleTeal,
    borderRadius: 9,
    marginBottom: 9,
    padding: 10,
  },
  feedbackText: {
    color: colors.teal,
    fontSize: 10,
    lineHeight: 16,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  summaryCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 11,
    borderWidth: 1,
    flexBasis: 150,
    flexGrow: 1,
    minWidth: 130,
    padding: 11,
  },
  summaryLabel: {
    color: colors.slate600,
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 14,
  },
  summaryValue: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 5,
  },
  summaryHint: {
    color: colors.slate500,
    fontSize: 8,
    lineHeight: 13,
    marginTop: 5,
  },
  searchInput: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.navy,
    fontSize: 11,
    marginTop: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    width: '100%',
  },
  paymentDetails: {
    backgroundColor: colors.slate100,
    borderRadius: 10,
    marginTop: 10,
    padding: 10,
  },
  paymentSectionTitle: {
    color: colors.navy,
    fontSize: 10,
    fontWeight: '800',
    marginTop: 5,
    marginBottom: 3,
  },
  paymentDivider: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    marginVertical: 7,
  },
  demoRowNote: {
    color: colors.slate500,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 7,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 11,
    borderWidth: 1,
    marginTop: 10,
    padding: 17,
  },
  emptyStateText: {
    color: colors.slate600,
    fontSize: 10,
    lineHeight: 16,
    textAlign: 'center',
  },
});
