import { router, useLocalSearchParams } from 'expo-router';
import RepairGuideDetailsScreen from '../../../screens/RepairGuideDetailsScreen';
import { useApp } from '../../../context/AppContext';

export default function CustomerGuideDetailsRoute() {
  const { approvedRepairGuides } = useApp();
  const params = useLocalSearchParams<{ id: string }>();
  const guideId = Array.isArray(params.id) ? params.id[0] : params.id;

  return (
    <RepairGuideDetailsScreen
      guideId={guideId}
      guides={approvedRepairGuides}
      onBack={() => router.back()}
      onProblemSolved={() => router.replace('/customer')}
      onFindTechnician={(category) =>
        router.push({
          pathname: '/customer/technicians',
          params: { category },
        })
      }
    />
  );
}
