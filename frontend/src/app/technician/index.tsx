import { router } from 'expo-router';
import TechnicianDashboardScreen from '../../screens/TechnicianDashboardScreen';
import { useApp } from '../../context/AppContext';

export default function TechnicianDashboardRoute() {
  const {
    technicians,
    serviceRequests,
    signOut,
    updateRequestStatus,
  } = useApp();

  return (
    <TechnicianDashboardScreen
      technicians={technicians}
      requests={serviceRequests}
      onBack={() => {
        signOut();
        router.replace('/');
      }}
      onUpdateRequest={(requestId, status, technicianId) =>
        updateRequestStatus(requestId, status, technicianId)
      }
    />
  );
}
