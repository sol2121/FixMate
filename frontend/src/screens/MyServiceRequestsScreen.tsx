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
import { demoTechnicians } from '../data/demoTechnicians';
import {
  type DemoServiceRequest,
  type DemoServiceRequestStatus,
} from '../data/demoServiceRequests';

type MyServiceRequestsScreenProps = {
  requests: DemoServiceRequest[];
  customerId: string;
  onBack: () => void;
  onSelectRequest: (requestId: string) => void;
  backLabel?: string;
};

type StatusFilter = 'All' | DemoServiceRequestStatus;

const statusFilters: StatusFilter[] = [
  'All',
  'Pending',
  'Accepted',
  'In Progress',
  'Completed',
  'Cancelled',
  'Rejected',
];

const statusColors: Record<
  DemoServiceRequestStatus,
  { backgroundColor: string; color: string }
> = {
  Pending: { backgroundColor: '#FFF7ED', color: '#9A5B13' },
  Accepted: { backgroundColor: '#E8F6F2', color: '#08785F' },
  'In Progress': { backgroundColor: '#E8EAFE', color: '#34468A' },
  Completed: { backgroundColor: '#DCFCE7', color: '#166534' },
  Cancelled: { backgroundColor: '#F1F5F9', color: '#64748B' },
  Rejected: { backgroundColor: '#FBEBEB', color: '#C74747' },
};

function formatRequestDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getTechnicianName(technicianId: string | null) {
  if (!technicianId) return 'Not assigned';
  return (
    demoTechnicians.find(({ id }) => id === technicianId)?.fullName ??
    'Demo technician unavailable'
  );
}

function StatusBadge({ status }: { status: DemoServiceRequestStatus }) {
  const statusColor = statusColors[status];
  return (
    <View
      style={[
        styles.statusBadge,
        { backgroundColor: statusColor.backgroundColor },
      ]}
    >
      <Text style={[styles.statusText, { color: statusColor.color }]}>
        {status}
      </Text>
    </View>
  );
}

function RequestCard({
  request,
  onPress,
}: {
  request: DemoServiceRequest;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.requestCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.requestCardTop}>
        <Text style={styles.requestId}>{request.id}</Text>
        <StatusBadge status={request.status} />
      </View>
      <Text style={styles.problemTitle}>{request.problemTitle}</Text>
      <Text style={styles.category}>{request.category}</Text>
      <View style={styles.cardDivider} />
      <View style={styles.cardMetaRow}>
        <Text style={styles.metaLabel}>Technician</Text>
        <Text style={styles.metaValue}>
          {getTechnicianName(request.technicianId)}
        </Text>
      </View>
      <View style={styles.cardMetaRow}>
        <Text style={styles.metaLabel}>Requested</Text>
        <Text style={styles.metaValue}>
          {formatRequestDate(request.requestDate)}
        </Text>
      </View>
      <View style={styles.cardMetaRow}>
        <Text style={styles.metaLabel}>Preferred date</Text>
        <Text style={styles.metaValue}>
          {formatRequestDate(request.preferredServiceDate)}
        </Text>
      </View>
      {request.preferredTime && (
        <View style={styles.cardMetaRow}>
          <Text style={styles.metaLabel}>Preferred time</Text>
          <Text style={styles.metaValue}>{request.preferredTime}</Text>
        </View>
      )}
      <Text style={styles.viewDetails}>View request tracking →</Text>
    </Pressable>
  );
}

export default function MyServiceRequestsScreen({
  requests,
  customerId,
  onBack,
  onSelectRequest,
  backLabel = '← Home',
}: MyServiceRequestsScreenProps) {
  const [searchText, setSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('All');

  const customerRequests = useMemo(
    () => requests.filter((request) => request.customerId === customerId),
    [customerId, requests],
  );

  const filteredRequests = useMemo(() => {
    const query = searchText.trim().toLocaleLowerCase();
    return customerRequests.filter((request) => {
      const matchesStatus =
        selectedStatus === 'All' || request.status === selectedStatus;
      const matchesSearch =
        query.length === 0 ||
        request.problemTitle.toLocaleLowerCase().includes(query) ||
        request.id.toLocaleLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [customerRequests, searchText, selectedStatus]);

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
              <Text style={styles.backText}>{backLabel}</Text>
            </Pressable>
            <Text style={styles.brand}>Fix-Mate</Text>
          </View>

          <Text style={styles.eyebrow}>REQUEST HISTORY · SESSION DEMO</Text>
          <Text style={styles.title}>My Service Requests</Text>

          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerTitle}>
              Session-only demonstration
            </Text>
            <Text style={styles.disclaimerText}>
              Example requests are fictional. Requests you submit are held in
              memory for this app session only; they are not sent to a
              technician or retained after closing or reloading the app.
            </Text>
          </View>

          <>
              <View style={styles.searchBox}>
                <Text style={styles.searchIcon}>⌕</Text>
                <TextInput
                  accessibilityLabel="Search service requests by title or request ID"
                  value={searchText}
                  onChangeText={setSearchText}
                  placeholder="Search title or request ID"
                  placeholderTextColor={colors.slate400}
                  returnKeyType="search"
                  style={styles.searchInput}
                />
                {searchText.length > 0 && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Clear request search"
                    onPress={() => setSearchText('')}
                    hitSlop={8}
                  >
                    <Text style={styles.clearSearch}>Clear</Text>
                  </Pressable>
                )}
              </View>

              <Text style={styles.filterLabel}>Filter by status</Text>
              <View style={styles.filters}>
                {statusFilters.map((status) => {
                  const isSelected = selectedStatus === status;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      key={status}
                      onPress={() => setSelectedStatus(status)}
                      style={[
                        styles.filterChip,
                        isSelected && styles.filterChipSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterText,
                          isSelected && styles.filterTextSelected,
                        ]}
                      >
                        {status}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.listHeading}>
                <Text style={styles.listTitle}>
                  Your requests in this session
                </Text>
                <Text style={styles.resultCount}>
                  {filteredRequests.length}{' '}
                  {filteredRequests.length === 1 ? 'request' : 'requests'}
                </Text>
              </View>

              {filteredRequests.length > 0 ? (
                <View style={styles.requestList}>
                  {filteredRequests.map((request) => (
                    <RequestCard
                      key={request.id}
                      request={request}
                      onPress={() => onSelectRequest(request.id)}
                    />
                  ))}
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>⌕</Text>
                  <Text style={styles.emptyTitle}>
                    {customerRequests.length === 0
                      ? 'No service requests yet'
                      : 'No requests found'}
                  </Text>
                  <Text style={styles.emptyMessage}>
                    {customerRequests.length === 0
                      ? 'Requests you submit will appear here.'
                      : 'Try a different title or request ID, or clear your filters.'}
                  </Text>
                  {customerRequests.length > 0 && (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        setSearchText('');
                        setSelectedStatus('All');
                      }}
                      style={({ pressed }) => [
                        styles.resetButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.resetButtonText}>Clear filters</Text>
                    </Pressable>
                  )}
                </View>
              )}
          </>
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
  border: '#E2E8F0',
  slate100: '#F1F5F9',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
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
    paddingBottom: 28,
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
    marginBottom: 26,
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
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 20,
    minHeight: 52,
    paddingHorizontal: 14,
  },
  searchIcon: {
    color: colors.teal,
    fontSize: 25,
    marginRight: 10,
  },
  searchInput: {
    color: colors.navy,
    flex: 1,
    fontSize: 14,
    minHeight: 50,
    paddingVertical: 0,
  },
  clearSearch: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 8,
  },
  filterLabel: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 18,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  filterChipSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  filterText: {
    color: colors.slate600,
    fontSize: 11,
    fontWeight: '600',
  },
  filterTextSelected: {
    color: colors.white,
  },
  listHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 25,
  },
  listTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '800',
  },
  resultCount: {
    color: colors.slate500,
    fontSize: 12,
  },
  requestList: {
    gap: 11,
  },
  requestCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  requestCardTop: {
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
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  problemTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 12,
  },
  category: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  cardDivider: {
    backgroundColor: colors.border,
    height: 1,
    marginVertical: 12,
  },
  cardMetaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  metaLabel: {
    color: colors.slate500,
    fontSize: 11,
    marginRight: 8,
  },
  metaValue: {
    color: colors.slate600,
    flexShrink: 1,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'right',
  },
  viewDetails: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'right',
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 10,
    paddingHorizontal: 22,
    paddingVertical: 30,
  },
  emptyIcon: {
    color: colors.teal,
    fontSize: 30,
  },
  emptyTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 8,
  },
  emptyMessage: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    textAlign: 'center',
  },
  resetButton: {
    backgroundColor: colors.navy,
    borderRadius: 10,
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  resetButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
