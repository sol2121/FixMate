import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  DEMO_CURRENT_CUSTOMER_ID,
  demoCustomers,
  demoTransactions as initialTransactions,
  type DemoCustomer,
  type DemoPaymentSubmission,
  type DemoTransaction,
} from '../data/demoAdminData';
import {
  demoComplaints as initialComplaints,
  type DemoComplaint,
  type DemoComplaintUpdate,
} from '../data/demoComplaints';
import {
  demoCustomerThreads,
  demoTechnicianThreads,
} from '../data/demoMessages';
import { demoNotifications as initialNotifications } from '../data/demoNotifications';
import type { DemoCustomerRating } from '../data/demoRatings';
import {
  demoServiceRequests as initialRequests,
  type DemoServiceRequest,
  type DemoServiceRequestStatus,
  type NewDemoServiceRequest,
} from '../data/demoServiceRequests';
import {
  demoTechnicians as initialTechnicians,
  type DemoTechnician,
  type DemoTechnicianApprovalStatus,
} from '../data/demoTechnicians';
import {
  getApprovedRepairGuides,
  repairGuides as initialGuides,
  type RepairGuide,
  type RepairGuideApprovalStatus,
} from '../data/repairGuides';
import type { DemoMessageThread } from '../screens/MessagesScreen';
import type { AccountRole, DemoAccountRegistration } from '../types/account';
import type { WorkspaceRole } from '../theme/tokens';

export const DEMO_CURRENT_TECHNICIAN_ID = 'demo-sara';

type Session = {
  role: WorkspaceRole;
  name: string;
  accountId: string;
};

type AppContextValue = {
  session: Session | null;
  signIn: (role: AccountRole, name?: string) => void;
  signOut: () => void;
  technicians: DemoTechnician[];
  customers: DemoCustomer[];
  serviceRequests: DemoServiceRequest[];
  transactions: DemoTransaction[];
  complaints: DemoComplaint[];
  notifications: typeof initialNotifications;
  customerRatings: DemoCustomerRating[];
  repairGuides: RepairGuide[];
  approvedRepairGuides: RepairGuide[];
  customerThreads: DemoMessageThread[];
  technicianThreads: DemoMessageThread[];
  toast: string | null;
  setToast: (message: string | null) => void;
  createServiceRequest: (request: NewDemoServiceRequest) => string;
  updateRequestStatus: (
    requestId: string,
    status: DemoServiceRequestStatus,
    technicianId?: string | null,
  ) => void;
  recordPayment: (
    requestId: string,
    submission: DemoPaymentSubmission,
  ) => boolean;
  submitRating: (
    requestId: string,
    rating: DemoCustomerRating['rating'],
    feedback: string,
  ) => boolean;
  updateTechnicianApproval: (
    technicianId: string,
    status: DemoTechnicianApprovalStatus,
  ) => void;
  updateTechnicianProfile: (
    technicianId: string,
    patch: Partial<
      Pick<DemoTechnician, 'specialties' | 'availability' | 'description' | 'location'>
    >,
  ) => void;
  addGuide: (guide: Omit<RepairGuide, 'id'>) => void;
  updateGuide: (guide: RepairGuide) => void;
  updateGuideApproval: (
    guideId: string,
    status: RepairGuideApprovalStatus,
  ) => void;
  deleteGuide: (guideId: string) => void;
  updateComplaint: (complaintId: string, update: DemoComplaintUpdate) => void;
  addComplaint: (complaint: Omit<DemoComplaint, 'id'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissNotification: (id: string) => void;
  sendCustomerMessage: (threadId: string, text: string) => void;
  sendTechnicianMessage: (threadId: string, text: string) => void;
  lastRegistration: DemoAccountRegistration | null;
  setLastRegistration: (value: DemoAccountRegistration | null) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [technicians, setTechnicians] = useState(initialTechnicians);
  const [serviceRequests, setServiceRequests] = useState(initialRequests);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [complaints, setComplaints] = useState(initialComplaints);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [customerRatings, setCustomerRatings] = useState<DemoCustomerRating[]>(
    [],
  );
  const [repairGuides, setRepairGuides] = useState(initialGuides);
  const [customerThreads, setCustomerThreads] = useState(demoCustomerThreads);
  const [technicianThreads, setTechnicianThreads] = useState(
    demoTechnicianThreads,
  );
  const [toast, setToast] = useState<string | null>(null);
  const [lastRegistration, setLastRegistration] =
    useState<DemoAccountRegistration | null>(null);
  const nextRequest = useRef(1);
  const nextRating = useRef(1);
  const nextGuide = useRef(1);
  const nextComplaint = useRef(1);
  const paidRequestIds = useRef(
    new Set(
      initialTransactions
        .filter(({ paymentStatus }) => paymentStatus === 'Simulated success')
        .map(({ requestId }) => requestId),
    ),
  );

  const approvedRepairGuides = useMemo(
    () => getApprovedRepairGuides(repairGuides),
    [repairGuides],
  );

  const signIn = useCallback((role: AccountRole, name?: string) => {
    const defaults: Record<AccountRole, Session> = {
      customer: {
        role: 'customer',
        name: name ?? 'Samira Demo',
        accountId: DEMO_CURRENT_CUSTOMER_ID,
      },
      technician: {
        role: 'technician',
        name: name ?? 'Sara Bekele',
        accountId: DEMO_CURRENT_TECHNICIAN_ID,
      },
      admin: {
        role: 'admin',
        name: name ?? 'Fix-Mate Admin',
        accountId: 'demo-admin',
      },
    };
    setSession(defaults[role]);
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
  }, []);

  const createServiceRequest = useCallback((request: NewDemoServiceRequest) => {
    const now = new Date();
    const requestDate = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-');
    const requestId = `FM-LOCAL-${Date.now().toString(36).toUpperCase()}-${nextRequest.current}`;
    nextRequest.current += 1;
    setServiceRequests((current) => [
      {
        ...request,
        id: requestId,
        customerId: DEMO_CURRENT_CUSTOMER_ID,
        requestDate,
        status: 'Pending',
      },
      ...current,
    ]);
    setToast('Request submitted. A technician can review it in this sample workspace.');
    return requestId;
  }, []);

  const updateRequestStatus = useCallback(
    (
      requestId: string,
      status: DemoServiceRequestStatus,
      technicianId?: string | null,
    ) => {
      setServiceRequests((current) =>
        current.map((request) =>
          request.id === requestId
            ? {
                ...request,
                status,
                technicianId:
                  technicianId === undefined
                    ? request.technicianId
                    : technicianId,
              }
            : request,
        ),
      );
      setToast(`Request ${requestId} is now ${status}.`);
    },
    [],
  );

  const recordPayment = useCallback(
    (requestId: string, submission: DemoPaymentSubmission) => {
      const request = serviceRequests.find(({ id }) => id === requestId);
      if (
        !request ||
        request.status !== 'Completed' ||
        !request.technicianId ||
        transactions.some(({ id }) => id === submission.id)
      ) {
        return false;
      }
      if (
        submission.paymentStatus === 'Simulated success' &&
        paidRequestIds.current.has(request.id)
      ) {
        return false;
      }
      const now = new Date();
      const paymentDate =
        submission.paymentStatus === 'Simulated success'
          ? [
              now.getFullYear(),
              String(now.getMonth() + 1).padStart(2, '0'),
              String(now.getDate()).padStart(2, '0'),
            ].join('-')
          : null;
      if (submission.paymentStatus === 'Simulated success') {
        paidRequestIds.current.add(request.id);
      }
      setTransactions((current) => [
        {
          ...submission,
          requestId: request.id,
          customerId: request.customerId,
          technicianId: request.technicianId as string,
          paymentDate,
        },
        ...current,
      ]);
      setToast(
        submission.paymentStatus === 'Simulated success'
          ? 'Sample payment recorded locally. Chapa is not connected.'
          : 'Sample payment was not completed.',
      );
      return true;
    },
    [serviceRequests, transactions],
  );

  const submitRating = useCallback(
    (
      requestId: string,
      rating: DemoCustomerRating['rating'],
      feedback: string,
    ) => {
      const request = serviceRequests.find(({ id }) => id === requestId);
      if (
        !request ||
        request.status !== 'Completed' ||
        !request.technicianId ||
        customerRatings.some((item) => item.requestId === request.id)
      ) {
        return false;
      }
      const newRating: DemoCustomerRating = {
        id: `FM-LOCAL-RATING-${nextRating.current}`,
        requestId: request.id,
        customerId: request.customerId,
        technicianId: request.technicianId,
        rating,
        feedback: feedback.trim(),
        submittedAt: new Date().toISOString(),
      };
      nextRating.current += 1;
      setCustomerRatings((current) => [newRating, ...current]);
      setToast('Thank you. Your rating was saved in this sample workspace.');
      return true;
    },
    [customerRatings, serviceRequests],
  );

  const updateTechnicianApproval = useCallback(
    (technicianId: string, status: DemoTechnicianApprovalStatus) => {
      setTechnicians((current) =>
        current.map((technician) =>
          technician.id === technicianId
            ? { ...technician, approvalStatus: status }
            : technician,
        ),
      );
      setToast(`Technician profile is now ${status}.`);
    },
    [],
  );

  const updateTechnicianProfile = useCallback(
    (
      technicianId: string,
      patch: Partial<
        Pick<
          DemoTechnician,
          'specialties' | 'availability' | 'description' | 'location'
        >
      >,
    ) => {
      setTechnicians((current) =>
        current.map((technician) =>
          technician.id === technicianId ? { ...technician, ...patch } : technician,
        ),
      );
      setToast('Profile changes saved in this sample workspace.');
    },
    [],
  );

  const addGuide = useCallback((guide: Omit<RepairGuide, 'id'>) => {
    const id = `admin-guide-${Date.now().toString(36)}-${nextGuide.current}`;
    nextGuide.current += 1;
    setRepairGuides((current) => [...current, { ...guide, id }]);
    setToast('Repair guide saved as a local sample.');
  }, []);

  const updateGuide = useCallback((guide: RepairGuide) => {
    setRepairGuides((current) =>
      current.map((item) => (item.id === guide.id ? guide : item)),
    );
    setToast('Repair guide updated.');
  }, []);

  const updateGuideApproval = useCallback(
    (guideId: string, status: RepairGuideApprovalStatus) => {
      setRepairGuides((current) =>
        current.map((guide) =>
          guide.id === guideId ? { ...guide, approvalStatus: status } : guide,
        ),
      );
      setToast(`Guide is now ${status}.`);
    },
    [],
  );

  const deleteGuide = useCallback((guideId: string) => {
    setRepairGuides((current) => current.filter((guide) => guide.id !== guideId));
    setToast('Guide removed from this sample workspace.');
  }, []);

  const updateComplaint = useCallback(
    (complaintId: string, update: DemoComplaintUpdate) => {
      setComplaints((current) =>
        current.map((complaint) =>
          complaint.id === complaintId ? { ...complaint, ...update } : complaint,
        ),
      );
      setToast('Complaint updated.');
    },
    [],
  );

  const addComplaint = useCallback((complaint: Omit<DemoComplaint, 'id'>) => {
    const id = `FM-LOCAL-CMP-${nextComplaint.current}`;
    nextComplaint.current += 1;
    setComplaints((current) => [{ ...complaint, id }, ...current]);
    setToast('Complaint submitted in this sample workspace.');
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((current) =>
      current.map((item) => ({ ...item, isRead: true })),
    );
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((current) => current.filter((item) => item.id !== id));
  }, []);

  const sendCustomerMessage = useCallback((threadId: string, text: string) => {
    setCustomerThreads((current) =>
      current.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              messages: [
                ...thread.messages,
                {
                  id: `local-${Date.now()}`,
                  sender: 'self',
                  text,
                  timestamp: new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                },
              ],
            }
          : thread,
      ),
    );
  }, []);

  const sendTechnicianMessage = useCallback((threadId: string, text: string) => {
    setTechnicianThreads((current) =>
      current.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              messages: [
                ...thread.messages,
                {
                  id: `local-${Date.now()}`,
                  sender: 'self',
                  text,
                  timestamp: new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                },
              ],
            }
          : thread,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({
      session,
      signIn,
      signOut,
      technicians,
      customers: demoCustomers,
      serviceRequests,
      transactions,
      complaints,
      notifications,
      customerRatings,
      repairGuides,
      approvedRepairGuides,
      customerThreads,
      technicianThreads,
      toast,
      setToast,
      createServiceRequest,
      updateRequestStatus,
      recordPayment,
      submitRating,
      updateTechnicianApproval,
      updateTechnicianProfile,
      addGuide,
      updateGuide,
      updateGuideApproval,
      deleteGuide,
      updateComplaint,
      addComplaint,
      markNotificationRead,
      markAllNotificationsRead,
      dismissNotification,
      sendCustomerMessage,
      sendTechnicianMessage,
      lastRegistration,
      setLastRegistration,
    }),
    [
      addComplaint,
      addGuide,
      approvedRepairGuides,
      complaints,
      createServiceRequest,
      customerRatings,
      customerThreads,
      deleteGuide,
      dismissNotification,
      lastRegistration,
      markAllNotificationsRead,
      markNotificationRead,
      notifications,
      recordPayment,
      repairGuides,
      sendCustomerMessage,
      sendTechnicianMessage,
      serviceRequests,
      session,
      signIn,
      signOut,
      submitRating,
      technicianThreads,
      technicians,
      toast,
      transactions,
      updateComplaint,
      updateGuide,
      updateGuideApproval,
      updateRequestStatus,
      updateTechnicianApproval,
      updateTechnicianProfile,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
