import { router, useLocalSearchParams } from 'expo-router';
import RepairCategoriesScreen from '../../../screens/RepairCategoriesScreen';
import { useApp } from '../../../context/AppContext';

export default function CustomerGuidesRoute() {
  const { approvedRepairGuides } = useApp();
  const params = useLocalSearchParams<{
    category?: string;
    q?: string;
  }>();

  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;

  const searchQuery = Array.isArray(params.q)
    ? params.q[0]
    : params.q;

  return (
    <RepairCategoriesScreen
      guides={approvedRepairGuides}
      initialSelectedCategory={category ?? null}
      initialSearchText={searchQuery ?? ''}
      onBack={() => router.replace('/customer')}
      onSelectGuide={(guideId) =>
        router.push({
          pathname: '/customer/guides/[id]',
          params: { id: guideId },
        })
      }
    />
  );
}