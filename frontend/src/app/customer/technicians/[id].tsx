import { router, useLocalSearchParams } from 'expo-router';
import TechnicianProfileScreen from '../../../screens/TechnicianProfileScreen';
import { useApp } from '../../../context/AppContext';

export default function CustomerTechnicianProfileRoute() {
  const { technicians, customerRatings } = useApp();
  const params = useLocalSearchParams<{ id: string }>();
  const technicianId = Array.isArray(params.id) ? params.id[0] : params.id;

  const approvedTechnicians = technicians.filter(
    (technician) => technician.approvalStatus === 'Approved'
  );

  return (
    <TechnicianProfileScreen
      technicians={approvedTechnicians}
      technicianId={technicianId}
      customerRatings={customerRatings}
      onBack={() => router.back()}
      onRequestService={() =>
        router.push({
          pathname: '/customer/service-request',
          params: { technicianId },
        })
      }
    />
  );
}
