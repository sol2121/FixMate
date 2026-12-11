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
import type { RepairGuide } from '../data/repairGuides';
import { repairCategories as categories } from '../data/repairCategories';

type RepairCategoriesScreenProps = {
  guides: RepairGuide[];
  initialSelectedCategory?: string | null;
  initialSearchText?: string;
  onBack: () => void;
  onSelectGuide: (guideId: string) => void;
};

export default function RepairCategoriesScreen({
  guides,
  initialSelectedCategory = null,
  initialSearchText = '',
  onBack,
  onSelectGuide,
}: RepairCategoriesScreenProps) {
  const [searchText, setSearchText] = useState(initialSearchText);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialSelectedCategory,
  );

 
  const filteredCategories = useMemo(() => {
    const query = searchText.trim().toLocaleLowerCase();
    if (!query) return categories;

    const words = query
      .split(/[\s,.;!?]+/)
      .filter((word) => word.length > 2)
      .filter(
        (word) =>
          ![
            'the',
            'my',
            'is',
            'are',
            'not',
            'does',
            'doesnt',
            'dont',
            'and',
            'for',
            'from',
            'with',
            'this',
            'that',
            'what',
            'why',
            'how',
          ].includes(word),
      );

    const categoryKeywords: Record<string, string[]> = {
      'Electric Stove': [
        'electric',
        'stove',
        'cooker',
        'heating',
        'heat',
        'burner',
        'cooking',
        'oven',
        'hotplate',
      ],
      'Light Switch': [
        'switch',
        'light',
        'lighting',
        'wall',
        'lamp',
        'bulb',
        'buzzing',
      ],
      'Power Adapter': [
        'adapter',
        'charger',
        'charging',
        'power',
        'plug',
        'socket',
        'cable',
        'device',
      ],
      'Basic Water and Plumbing': [
        'water',
        'plumbing',
        'tap',
        'faucet',
        'leak',
        'leaking',
        'dripping',
        'pipe',
        'drain',
      ],
    };

    return categories.filter((category) => {
      const categoryText = [
        category.title,
        category.subtitle,
        category.safetyNote ?? '',
        ...(categoryKeywords[category.title] ?? []),
      ]
        .join(' ')
        .toLocaleLowerCase();

      return words.some((word) => categoryText.includes(word));
    });
  }, [searchText]);


  const filteredGuides = useMemo(
    () => {
      const query = searchText.trim().toLocaleLowerCase();
      return guides.filter((guide) => {
        const matchesCategory =
          !selectedCategory || guide.category === selectedCategory;
        const searchableText = [
          guide.title,
          guide.category,
          guide.summary,
          guide.problemDescription,
          guide.videoTitle,
          guide.videoDescription,
          guide.hazardWarning,
          ...guide.searchKeywords,
          ...guide.toolsPreparation,
          guide.amharic.category,
          guide.amharic.title,
          guide.amharic.summary,
          guide.amharic.problemDescription,
          guide.amharic.videoTitle,
          guide.amharic.videoDescription,
          guide.amharic.hazardWarning,
          ...guide.amharic.toolsPreparation,
          ...guide.steps.map(({ title, instruction }) => `${title} ${instruction}`),
          ...guide.amharic.steps.map(
            ({ title, instruction }) => `${title} ${instruction}`,
          ),
        ]
          .join(' ')
          .toLocaleLowerCase();

        return (
          matchesCategory && (!query || searchableText.includes(query))
        );
      });
    },
    [guides, searchText, selectedCategory],
  );

  const selectedDetails = categories.find(
    (category) => category.title === selectedCategory,
  );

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

          <Text style={styles.eyebrow}>BROWSE SERVICES</Text>
          <Text style={styles.title}>Repair Categories</Text>
          <Text style={styles.description}>
            Browse practical guides for these four household repair areas.
          </Text>

          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              accessibilityLabel="Search repair categories"
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search repair areas or guides"
              placeholderTextColor={colors.slate400}
              returnKeyType="search"
              style={styles.searchInput}
            />
            {searchText.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear category search"
                onPress={() => setSearchText('')}
                hitSlop={8}
              >
                <Text style={styles.clearSearch}>Clear</Text>
              </Pressable>
            )}
          </View>

          {selectedDetails && (
            <View style={styles.selectedCard}>
              <View style={styles.selectedHeading}>
                <Text style={styles.selectedIcon}>{selectedDetails.icon}</Text>
                <View style={styles.selectedCopy}>
                  <Text style={styles.selectedEyebrow}>SELECTED CATEGORY</Text>
                  <Text style={styles.selectedTitle}>
                    {selectedDetails.title}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear selected category"
                  onPress={() => setSelectedCategory(null)}
                  hitSlop={8}
                >
                  <Text style={styles.clearSelection}>×</Text>
                </Pressable>
              </View>
              <Text style={styles.demoMessage}>
                This is a demo selection. No service request has been created.
              </Text>
              {selectedDetails.safetyNote && (
                <View style={styles.safetyNotice}>
                  <Text style={styles.safetyIcon}>ⓘ</Text>
                  <Text style={styles.safetyText}>
                    {selectedDetails.safetyNote}
                  </Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.listHeading}>
            <Text style={styles.listTitle}>Repair areas</Text>
            <Text style={styles.resultCount}>
              {filteredCategories.length}
            </Text>
          </View>

          {filteredCategories.length > 0 ? (
            <View style={styles.categoryList}>
              {filteredCategories.map((category) => {
                const isSelected = selectedCategory === category.title;

                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    key={category.title}
                    onPress={() => setSelectedCategory(category.title)}
                    style={({ pressed }) => [
                      styles.categoryCard,
                      isSelected && styles.categoryCardSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.categoryIconWrap,
                        isSelected && styles.categoryIconWrapSelected,
                      ]}
                    >
                      <Text style={styles.categoryIcon}>{category.icon}</Text>
                    </View>
                    <View style={styles.categoryCopy}>
                      <Text
                        style={[
                          styles.categoryTitle,
                          isSelected && styles.categoryTitleSelected,
                        ]}
                      >
                        {category.title}
                      </Text>
                      <Text style={styles.categorySubtitle}>
                        {category.subtitle}
                      </Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🔎</Text>
              <Text style={styles.emptyTitle}>No categories found</Text>
              <Text style={styles.emptyMessage}>
                Try “stove”, “switch”, “adapter”, or “water”.
              </Text>
            </View>
          )}

          <View style={styles.listHeading}>
            <Text style={styles.listTitle}>
              {selectedCategory
                ? `${selectedCategory} Repair Guides`
                : 'All Repair Guides'}
            </Text>
          </View>
          {filteredGuides.length > 0 ? (
            <View style={styles.guideList}>
              {filteredGuides.map((guide) => (
                <Pressable
                  accessibilityRole="button"
                  key={guide.id}
                  onPress={() => onSelectGuide(guide.id)}
                  style={({ pressed }) => [
                    styles.guideCard,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.guideIconWrap}>
                    <Text style={styles.guideIcon}>{guide.categoryIcon}</Text>
                  </View>
                  <View style={styles.guideCopy}>
                    <Text style={styles.guideTitle}>{guide.title}</Text>
                    <Text style={styles.guideCategory}>{guide.category}</Text>
                    <Text style={styles.guideSummary}>{guide.summary}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyMessage}>
                No guides match this search. Try another repair term.
              </Text>
            </View>
          )}

          <Text style={styles.footer}>
            For hazardous or specialist work, contact a qualified technician.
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
  redBackground: '#FFF7ED',
  redText: '#9A3412',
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
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 22,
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
  selectedCard: {
    backgroundColor: colors.paleTeal,
    borderColor: '#B8E1D6',
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 18,
    padding: 16,
  },
  selectedHeading: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  selectedIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  selectedCopy: {
    flex: 1,
  },
  selectedEyebrow: {
    color: colors.teal,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  selectedTitle: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 2,
  },
  clearSelection: {
    color: colors.slate500,
    fontSize: 24,
    paddingHorizontal: 4,
  },
  demoMessage: {
    color: colors.slate600,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },
  safetyNotice: {
    alignItems: 'flex-start',
    backgroundColor: colors.redBackground,
    borderRadius: 10,
    flexDirection: 'row',
    marginTop: 12,
    padding: 12,
  },
  safetyIcon: {
    color: colors.redText,
    fontSize: 16,
    fontWeight: '700',
    marginRight: 8,
  },
  safetyText: {
    color: colors.redText,
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  listHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 12,
    marginTop: 26,
  },
  listTitle: {
    color: colors.navy,
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
  },
  resultCount: {
    color: colors.slate500,
    fontSize: 13,
  },
  categoryList: {
    gap: 10,
  },
  categoryCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 82,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  categoryCardSelected: {
    backgroundColor: colors.paleLavender,
    borderColor: colors.navy,
  },
  categoryIconWrap: {
    alignItems: 'center',
    backgroundColor: colors.slate100,
    borderRadius: 12,
    height: 48,
    justifyContent: 'center',
    marginRight: 12,
    width: 48,
  },
  categoryIconWrapSelected: {
    backgroundColor: colors.white,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryCopy: {
    flex: 1,
  },
  categoryTitle: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '700',
  },
  categoryTitleSelected: {
    color: colors.teal,
  },
  categorySubtitle: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  guideList: {
    gap: 10,
  },
  guideCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  guideIconWrap: {
    alignItems: 'center',
    backgroundColor: colors.paleLavender,
    borderRadius: 12,
    height: 48,
    justifyContent: 'center',
    marginRight: 12,
    width: 48,
  },
  guideIcon: {
    fontSize: 23,
  },
  guideCopy: {
    flex: 1,
  },
  guideTitle: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  guideCategory: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
  },
  guideSummary: {
    color: colors.slate500,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  chevron: {
    color: colors.slate400,
    fontSize: 27,
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 4,
    paddingHorizontal: 24,
    paddingVertical: 30,
  },
  emptyIcon: {
    fontSize: 30,
  },
  emptyTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  emptyMessage: {
    color: colors.slate500,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
    textAlign: 'center',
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
