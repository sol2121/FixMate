import { router, useLocalSearchParams } from 'expo-router';
import ServiceRequestScreen from '../../screens/ServiceRequestScreen';
import { useApp } from '../../context/AppContext';

export default function CustomerServiceRequestRoute() {
  const { technicians, createServiceRequest } = useApp();
  const params = useLocalSearchParams<{ technicianId?: string }>();

  const technicianId = Array.isArray(params.technicianId)
    ? params.technicianId[0]
    : params.technicianId;

  return (
    <ServiceRequestScreen
      technicians={technicians}
      selectedTechnicianId={technicianId ?? null}
      onBack={() => router.back()}
      onSubmit={createServiceRequest}
      onViewRequests={() => router.replace('/customer/requests')}
    />
  );
}
