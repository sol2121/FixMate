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
  getDemoTechnicianForCategory,
  type DemoTechnician,
} from '../data/demoTechnicians';
import { repairCategories } from '../data/repairCategories';

type SortOption = 'rating' | 'completedJobs';

type TechnicianListingScreenProps = {
  technicians: DemoTechnician[];
  initialCategory?: string | null;
  onBack: () => void;
  onSelectTechnician: (technicianId: string) => void;
};

export default function TechnicianListingScreen({
  technicians,
  initialCategory = null,
  onBack,
  onSelectTechnician,
}: TechnicianListingScreenProps) {
  const approvedTechnicians = useMemo(
    () =>
      technicians.filter(({ approvalStatus }) => approvalStatus === 'Approved'),
    [technicians],
  );
  const initialSpecialist = initialCategory
    ? getDemoTechnicianForCategory(initialCategory, approvedTechnicians)
    : undefined;
  const categoryTechnicians = useMemo(
    () =>
      repairCategories.flatMap(({ title }) => {
        const technician = getDemoTechnicianForCategory(
          title,
          approvedTechnicians,
        );
        return technician ? [technician] : [];
      }),
    [approvedTechnicians],
  );
  const specialties = useMemo(
    () => [
      'All specialties',
      ...Array.from(
        new Set(categoryTechnicians.map(({ specialty }) => specialty)),
      ),
    ],
    [categoryTechnicians],
  );
  const [searchText, setSearchText] = useState(
    initialSpecialist?.specialty ?? initialCategory ?? '',
  );
  const [selectedSpecialty, setSelectedSpecialty] =
    useState('All specialties');
  const [sortBy, setSortBy] = useState<SortOption>('rating');

  const filteredTechnicians = useMemo(() => {
    const query = searchText.trim().toLocaleLowerCase();
    return categoryTechnicians
      .filter((technician) => {
        const matchesSearch =
          query.length === 0 ||
          technician.fullName.toLocaleLowerCase().includes(query) ||
          technician.specialty.toLocaleLowerCase().includes(query);
        const matchesSpecialty =
          selectedSpecialty === 'All specialties' ||
          technician.specialty === selectedSpecialty;
        return matchesSearch && matchesSpecialty;
      })
      .sort((first, second) =>
        sortBy === 'rating'
          ? second.rating - first.rating ||
            second.completedJobs - first.completedJobs
          : second.completedJobs - first.completedJobs ||
            second.rating - first.rating,
      );
  }, [categoryTechnicians, searchText, selectedSpecialty, sortBy]);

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
              <Text style={styles.backText}>← Home</Text>
            </Pressable>
            <Text style={styles.brand}>Fix-Mate</Text>
          </View>

          <Text style={styles.eyebrow}>LOCAL HELP · DILLA</Text>
          <Text style={styles.title}>Find a Technician</Text>
          <Text style={styles.description}>
            {initialCategory
              ? `Sample technician profiles for ${initialCategory}.`
              : 'Browse sample profiles and choose a specialty to explore.'}
          </Text>

          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerTitle}>Fictional demo profiles</Text>
            <Text style={styles.disclaimerText}>
              All names, locations, ratings, job counts and availability shown
              here are fictional examples. No technician is real or verified.
            </Text>
          </View>

          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              accessibilityLabel="Search technicians by name or specialty"
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search name or specialty"
              placeholderTextColor={colors.slate400}
              returnKeyType="search"
              style={styles.searchInput}
            />
            {searchText.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear technician search"
                onPress={() => setSearchText('')}
                hitSlop={8}
              >
                <Text style={styles.clearSearch}>Clear</Text>
              </Pressable>
            )}
          </View>

          <Text style={styles.filterLabel}>Filter by specialty</Text>
          <View style={styles.specialtyFilters}>
            {specialties.map((specialty) => {
              const isSelected = selectedSpecialty === specialty;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  key={specialty}
                  onPress={() => setSelectedSpecialty(specialty)}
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
                    {specialty}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.listHeading}>
            <View>
              <Text style={styles.listTitle}>Sample technicians</Text>
              <Text style={styles.resultCount}>
                {filteredTechnicians.length}{' '}
                {filteredTechnicians.length === 1 ? 'profile' : 'profiles'}
              </Text>
            </View>
            <View style={styles.sortControls}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: sortBy === 'rating' }}
                onPress={() => setSortBy('rating')}
                style={[
                  styles.sortButton,
                  sortBy === 'rating' && styles.sortButtonSelected,
                ]}
              >
                <Text
                  style={[
                    styles.sortText,
                    sortBy === 'rating' && styles.sortTextSelected,
                  ]}
                >
                  Rating
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: sortBy === 'completedJobs' }}
                onPress={() => setSortBy('completedJobs')}
                style={[
                  styles.sortButton,
                  sortBy === 'completedJobs' && styles.sortButtonSelected,
                ]}
              >
                <Text
                  style={[
                    styles.sortText,
                    sortBy === 'completedJobs' && styles.sortTextSelected,
                  ]}
                >
                  Jobs
                </Text>
              </Pressable>
            </View>
          </View>

          {filteredTechnicians.length > 0 ? (
            <View style={styles.technicianList}>
              {filteredTechnicians.map((technician) => (
                <Pressable
                  accessibilityRole="button"
                  key={technician.id}
                  onPress={() => onSelectTechnician(technician.id)}
                  style={({ pressed }) => [
                    styles.technicianCard,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {technician.initials}
                      </Text>
                    </View>
                    <View style={styles.technicianCopy}>
                      <Text style={styles.technicianName}>
                        {technician.fullName}
                      </Text>
                      <Text style={styles.technicianSpecialty}>
                        {technician.specialty}
                      </Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </View>

                  <View style={styles.metricsRow}>
                    <Text style={styles.rating}>★ {technician.rating}</Text>
                    <Text style={styles.jobCount}>
                      {technician.completedJobs} demo jobs
                    </Text>
                  </View>
                  <Text style={styles.location}>{technician.location}</Text>
                  <View style={styles.cardBottomRow}>
                    <View
                      style={[
                        styles.availabilityBadge,
                        technician.availability === 'Available today'
                          ? styles.availableBadge
                          : technician.availability === 'Busy today'
                            ? styles.busyBadge
                            : styles.unavailableBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.availabilityText,
                          technician.availability === 'Available today'
                            ? styles.availableText
                            : technician.availability === 'Busy today'
                              ? styles.busyText
                              : styles.unavailableText,
                        ]}
                      >
                        {technician.availability}
                      </Text>
                    </View>
                    <Text style={styles.cardHint}>View demo profile →</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>⌕</Text>
              <Text style={styles.emptyTitle}>
                {initialCategory
                  ? `No sample specialist for ${initialCategory}`
                  : 'No technicians found'}
              </Text>
              <Text style={styles.emptyMessage}>
                {initialCategory
                  ? 'You can clear the search to browse all available demo profiles.'
                  : 'Try another name or specialty, or clear the current filters.'}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setSearchText('');
                  setSelectedSpecialty('All specialties');
                }}
                style={styles.resetButton}
              >
                <Text style={styles.resetButtonText}>Clear filters</Text>
              </Pressable>
            </View>
          )}

          <Text style={styles.footer}>
            This demo does not connect to technicians or create service
            requests.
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
  paleLavender: '#E8EAFE',
  paleTeal: '#E8F6F2',
  border: '#E2E8F0',
  slate100: '#F1F5F9',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  greenBackground: '#E8F6F2',
  greenText: '#08785F',
  amberBackground: '#FFF7ED',
  amberText: '#9A5B13',
  mutedBackground: '#F1F5F9',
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
    marginBottom: 28,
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
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: colors.navy,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 6,
  },
  description: {
    color: colors.slate600,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  disclaimer: {
    backgroundColor: colors.paleLavender,
    borderRadius: 14,
    marginTop: 18,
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
    marginTop: 18,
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
    fontSize: 15,
    minHeight: 50,
    paddingVertical: 0,
  },
  clearSearch: {
    color: colors.teal,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  filterLabel: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 20,
  },
  specialtyFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterChipSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  filterChipText: {
    color: colors.slate600,
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipTextSelected: {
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
    marginTop: 3,
  },
  sortControls: {
    backgroundColor: colors.slate100,
    borderRadius: 10,
    flexDirection: 'row',
    padding: 3,
  },
  sortButton: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  sortButtonSelected: {
    backgroundColor: colors.white,
  },
  sortText: {
    color: colors.slate500,
    fontSize: 11,
    fontWeight: '600',
  },
  sortTextSelected: {
    color: colors.navy,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.paleLavender,
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    marginRight: 12,
    width: 50,
  },
  avatarText: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '800',
  },
  technicianList: {
    gap: 10,
  },
  technicianCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  cardTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  technicianCopy: {
    flex: 1,
  },
  technicianName: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '800',
  },
  technicianSpecialty: {
    color: colors.teal,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  chevron: {
    color: colors.slate400,
    fontSize: 26,
    marginLeft: 8,
  },
  metricsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 12,
  },
  rating: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
    marginRight: 12,
  },
  jobCount: {
    color: colors.slate500,
    fontSize: 12,
  },
  location: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 8,
  },
  cardBottomRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  availabilityBadge: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  availableBadge: {
    backgroundColor: colors.greenBackground,
  },
  busyBadge: {
    backgroundColor: colors.amberBackground,
  },
  unavailableBadge: {
    backgroundColor: colors.mutedBackground,
  },
  availabilityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  availableText: {
    color: colors.greenText,
  },
  busyText: {
    color: colors.amberText,
  },
  unavailableText: {
    color: colors.slate500,
  },
  cardHint: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 30,
  },
  emptyIcon: {
    color: colors.teal,
    fontSize: 32,
  },
  emptyTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 10,
  },
  emptyMessage: {
    color: colors.slate500,
    fontSize: 13,
    lineHeight: 19,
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
  footer: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 22,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
