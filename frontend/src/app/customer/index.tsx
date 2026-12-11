import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { AppButton, EmptyState, SearchField } from '../../components/FormControls';
import { Screen } from '../../components/Screen';
import StatusPill from '../../components/StatusPill';
import { useApp } from '../../context/AppContext';
import { DEMO_CURRENT_CUSTOMER_ID } from '../../data/demoAdminData';
import { repairCategories } from '../../data/repairCategories';
import { useI18n } from '../../i18n';
import { colors, fontFamily, radii, shadows, typography } from '../../theme/tokens';

export default function CustomerHome() {
  const { t } = useI18n();
  const { session, approvedRepairGuides, serviceRequests } = useApp();
  const [query, setQuery] = useState('');
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  const myRequests = serviceRequests.filter(
    (request) => request.customerId === DEMO_CURRENT_CUSTOMER_ID,
  );
  const recent = myRequests.slice(0, 3);
 
  const searchHits = useMemo(() => {
    const words = query
      .toLocaleLowerCase()
      .split(/[\s,.;!?]+/)
      .filter((word) => word.length > 2)
      .filter(
        (word) =>
          ![
            'the', 'my', 'is', 'are', 'not', 'does',
            'dont', 'and', 'for', 'from', 'with',
            'this', 'that', 'what', 'why', 'how',
          ].includes(word),
      );

    if (words.length === 0) {
      return { categories: [], guides: [] };
    }

    const categories = repairCategories.filter((category) => {
      const categoryText =
        `${category.title} ${category.subtitle}`.toLocaleLowerCase();

      const keywords: Record<string, string[]> = {
        'Electric Stove': [
          'electric', 'stove', 'cooker', 'heating',
          'heat', 'burner', 'oven',
        ],
        'Light Switch': [
          'switch', 'light', 'lighting', 'lamp', 'bulb',
        ],
        'Power Adapter': [
          'adapter', 'charger', 'charging', 'power',
          'plug', 'socket', 'cable',
        ],
        'Basic Water and Plumbing': [
          'water', 'plumbing', 'tap', 'faucet',
          'leak', 'leaking', 'dripping', 'pipe',
        ],
      };

      const searchableText = [
        categoryText,
        ...(keywords[category.title] ?? []),
      ].join(' ');

      return words.some((word) => searchableText.includes(word));
    });

    const guides = approvedRepairGuides.filter((guide) => {
      const searchableText = [
        guide.title,
        guide.category,
        guide.summary,
      ].join(' ').toLocaleLowerCase();

      return words.some((word) => searchableText.includes(word));
    });

    return { categories, guides };
  }, [approvedRepairGuides, query]);


  return (
    <Screen
      title={`${t('greeting')}, ${session?.name.split(' ')[0] ?? ''}`}
      subtitle="Search a household problem, open a repair guide, or find a local technician in Dilla."
    >
            <View style={styles.searchSection}>
        <Text style={styles.searchHeading}>
          What problem needs repair?
        </Text>
        <Text style={styles.searchDescription}>
          Describe the household problem in your own words. Fix-Mate will look
          for matching approved repair guides.
        </Text>
        <SearchField
          accessibilityLabel="Describe your household repair problem"
          onChangeText={setQuery}
          onSubmit={() => {
            if (query.trim()) {
              router.push({
                pathname: '/customer/guides',
                params: { q: query.trim() },
              });
            }
          }}
          placeholder="Example: My electric stove is not heating"
          showSearchButton
          value={query}
        />
      </View>

      {query.trim().length > 0 && searchHits && !Array.isArray(searchHits) && (
        <View style={styles.results}>
          {searchHits.categories.map((category) => (
            <Pressable
              key={category.title}
              onPress={() =>
                router.push({
                  pathname: '/customer/guides',
                  params: { category: category.title },
                })
              }
              style={styles.resultRow}
            >
              <Text style={styles.resultIcon}>{category.icon}</Text>
              <Text style={styles.resultTitle}>{category.title}</Text>
            </Pressable>
          ))}
          {searchHits.guides.map((guide) => (
            <Pressable
              key={guide.id}
              onPress={() => router.push(`/customer/guides/${guide.id}`)}
              style={styles.resultRow}
            >
              <Text style={styles.resultIcon}>{guide.categoryIcon}</Text>
              <Text style={styles.resultTitle}>{guide.title}</Text>
            </Pressable>
          ))}
          {searchHits.categories.length === 0 &&
            searchHits.guides.length === 0 && (
              <EmptyState
                title="No matching repairs yet"
                message={t('noGuides')}
                actionLabel={t('findTechnician')}
                onAction={() => router.push('/customer/technicians')}
              />
            )}
        </View>
      )}

      <Text style={styles.section}>{t('navGuides')}</Text>
      <View style={[styles.grid, isWide && styles.gridWide]}>
        {repairCategories.map((category) => (
          <View key={category.title} style={styles.card}>
            <Text style={styles.cardIcon}>{category.icon}</Text>
            <Text style={styles.cardTitle}>{category.title}</Text>
            <Text style={styles.cardBody}>{category.subtitle}</Text>
            <AppButton
              label={t('exploreGuide')}
              onPress={() =>
                router.push({
                  pathname: '/customer/guides',
                  params: { category: category.title },
                })
              }
              variant="outline"
            />
          </View>
        ))}
          </View>

      <View style={styles.sectionHead}>
        <Text style={styles.section}>Recent service requests</Text>
        <Pressable onPress={() => router.push('/customer/requests')}>
          <Text style={styles.link}>{t('navRequests')}</Text>
        </Pressable>
      </View>
      {recent.length === 0 ? (
        <EmptyState
          title={t('noRequests')}
          message="Submit a request after choosing a technician."
          actionLabel={t('requestService')}
          onAction={() => router.push('/customer/technicians')}
        />
      ) : (
        recent.map((request) => (
          <Pressable
            key={request.id}
            onPress={() => router.push(`/customer/requests/${request.id}`)}
            style={styles.techCard}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.meta}>{request.id}</Text>
              <Text style={styles.cardTitle}>{request.problemTitle}</Text>
              <Text style={styles.cardBody}>{request.requestDate}</Text>
            </View>
            <StatusPill label={request.status} compact />
          </Pressable>
        ))
      )}

      <Pressable
        onPress={() => router.push('/customer/assistant')}
        style={styles.assistant}
      >
        <Text style={styles.assistantTitle}>Repair Assistant</Text>
        <Text style={styles.assistantBody}>
          Ask a safety-first question. Answers use approved sample guidance, not
          live AI.
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
    searchSection: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.xl,
    padding: 20,
    marginTop: 8,
  },
  searchHeading: {
    color: colors.mainText,
    fontFamily,
    fontSize: typography.sectionTitle,
    fontWeight: '800',
    marginBottom: 8,
  },
  searchDescription: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.bodySmall,
    lineHeight: 21,
    marginBottom: 16,
  },
  results: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    marginTop: 12,
    padding: 8,
  },
  resultRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 8,
  },
  resultIcon: { fontSize: 18 },
  resultTitle: {
    color: colors.mainText,
    fontFamily,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  section: {
    color: colors.mainText,
    fontFamily,
    fontSize: typography.sectionTitle,
    fontWeight: '800',
    marginTop: 28,
    marginBottom: 12,
  },
  sectionHead: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  link: {
    color: colors.secondary,
    fontFamily,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridWide: {},
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexGrow: 1,
    gap: 8,
    minWidth: 150,
    padding: 14,
    width: '47%',
    ...shadows.card,
  },
  cardIcon: { fontSize: 26 },
  cardTitle: {
    color: colors.mainText,
    fontFamily,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
  cardBody: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.caption,
    lineHeight: 18,
  },
  techCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
    padding: 14,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.tealSoft,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  avatarText: { color: colors.secondary, fontFamily, fontWeight: '800' },
  meta: {
    color: colors.secondary,
    fontFamily,
    fontSize: 11,
    fontWeight: '800',
  },
  assistant: {
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    marginTop: 24,
    padding: 20,
  },
  assistantTitle: {
    color: colors.white,
    fontFamily,
    fontSize: typography.sectionTitle,
    fontWeight: '800',
  },
  assistantBody: {
    color: '#D5E3EE',
    fontFamily,
    marginTop: 8,
  },
});
