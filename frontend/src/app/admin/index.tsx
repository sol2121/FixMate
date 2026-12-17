import { router } from 'expo-router';
import AdminDashboardScreen from '../../screens/AdminDashboardScreen';
import { useApp } from '../../context/AppContext';

export default function AdminDashboardRoute() {
  const {
    technicians,
    serviceRequests,
    transactions,
    complaints,
    repairGuides,
    signOut,
    updateRequestStatus,
    addGuide,
    updateGuide,
    updateGuideApproval,
    deleteGuide,
    updateComplaint,
    updateTechnicianApproval,
  } = useApp();

  return (
    <AdminDashboardScreen
      technicians={technicians}
      requests={serviceRequests}
      transactions={transactions}
      complaints={complaints}
      guides={repairGuides}
      onBack={() => {
        signOut();
        router.replace('/');
      }}
      onUpdateRequest={(requestId, status, technicianId) =>
        updateRequestStatus(requestId, status, technicianId)
      }
      onAddGuide={addGuide}
      onUpdateGuide={updateGuide}
      onUpdateGuideApproval={updateGuideApproval}
      onDeleteGuide={deleteGuide}
      onUpdateComplaint={updateComplaint}
      onUpdateTechnicianApproval={updateTechnicianApproval}
    />
  );
}
