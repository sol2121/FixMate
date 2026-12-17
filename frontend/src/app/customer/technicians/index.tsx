import { router, useLocalSearchParams } from 'expo-router';
import TechnicianListingScreen from '../../../screens/TechnicianListingScreen';
import { useApp } from '../../../context/AppContext';

export default function CustomerTechniciansRoute() {
  const { technicians } = useApp();
  const params = useLocalSearchParams<{ category?: string }>();
  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;

  const approvedTechnicians = technicians.filter(
    (technician) => technician.approvalStatus === 'Approved'
  );

  return (
    <TechnicianListingScreen
      technicians={approvedTechnicians}
      initialCategory={category ?? null}
      onBack={() => router.back()}
      onSelectTechnician={(technicianId) =>
        router.push({
          pathname: '/customer/technicians/[id]',
          params: { id: technicianId },
        })
      }
    />
  );
}
