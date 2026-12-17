import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  Pressable,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import RoleSwitcherBar from './src/components/RoleSwitcherBar';
import StatusPill from './src/components/StatusPill';
import {
  colors as themeColors,
  radii,
  typography,
  type WorkspaceRole,
} from './src/theme/tokens';
import AIAssistantScreen from './src/screens/AIAssistantScreen';
import AccountTypeSelectionScreen from './src/screens/AccountTypeSelectionScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import LoginScreen from './src/screens/LoginScreen';
import MyServiceRequestsScreen from './src/screens/MyServiceRequestsScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import PaymentScreen from './src/screens/PaymentScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import RepairCategoriesScreen from './src/screens/RepairCategoriesScreen';
import RepairGuideDetailsScreen from './src/screens/RepairGuideDetailsScreen';
import RequestTrackingScreen from './src/screens/RequestTrackingScreen';
import ServiceRequestScreen from './src/screens/ServiceRequestScreen';
import TechnicianListingScreen from './src/screens/TechnicianListingScreen';
import TechnicianDashboardScreen from './src/screens/TechnicianDashboardScreen';
import TechnicianProfileScreen from './src/screens/TechnicianProfileScreen';
import UserProfileScreen from './src/screens/UserProfileScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import type {
  AccountRole,
  AccountType,
  DemoAccountRegistration,
} from './src/types/account';
import {
  demoTechnicians,
  getDemoTechnicianForCategory,
  type DemoTechnician,
  type DemoTechnicianApprovalStatus,
} from './src/data/demoTechnicians';
import { demoNotifications } from './src/data/demoNotifications';
import {
  demoComplaints,
  type DemoComplaint,
  type DemoComplaintUpdate,
} from './src/data/demoComplaints';
import { repairCategories } from './src/data/repairCategories';
import {
  getApprovedRepairGuides,
  repairGuides,
  type RepairGuide,
  type RepairGuideApprovalStatus,
} from './src/data/repairGuides';
import {
  demoServiceRequests,
  type DemoServiceRequest,
  type DemoServiceRequestStatus,
  type NewDemoServiceRequest,
} from './src/data/demoServiceRequests';
import {
  DEMO_CURRENT_CUSTOMER_ID,
  demoTransactions as initialDemoTransactions,
  type DemoPaymentSubmission,
  type DemoTransaction,
} from './src/data/demoAdminData';
import type { DemoCustomerRating } from './src/data/demoRatings';

type Tab = 'Home' | 'Requests' | 'AI Assistant' | 'Profile';
type AppScreen =
  | 'welcome'
  | 'home'
  | 'accountTypeSelection'
  | 'login'
  | 'register'
  | 'categories'
  | 'guide'
  | 'technicians'
  | 'technicianDashboard'
  | 'adminDashboard'
  | 'technicianProfile'
  | 'serviceRequest'
  | 'myRequests'
  | 'requestTracking'
  | 'payment'
  | 'userProfile'
  | 'notifications'
  | 'assistant';

const navigationItems: { label: Tab; icon: string }[] = [
  { label: 'Home', icon: '≡ƒÅá' },
  { label: 'Requests', icon: '≡ƒôï' },
  { label: 'AI Assistant', icon: 'Γ£ª' },
  { label: 'Profile', icon: '≡ƒæñ' },
];

const quickSearchSuggestions = [
  'Electric stove',
  'Light switch',
  'Water leak',
  'Power adapter',
];

export default function App() {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<Tab>('Home');
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('welcome');
  const [selectedAccountType, setSelectedAccountType] =
    useState<AccountRole | null>(null);
  const [accountTypeSelectionMode, setAccountTypeSelectionMode] = useState<
    'login' | 'register'
  >('register');
  const [
    accountTypeSelectionReturnScreen,
    setAccountTypeSelectionReturnScreen,
  ] = useState<'welcome' | 'login'>('welcome');
  const [technicianListingReturnScreen, setTechnicianListingReturnScreen] =
    useState<'home' | 'guide'>('home');
  const [loginReturnScreen, setLoginReturnScreen] = useState<
    'welcome' | 'home' | 'register'
  >('welcome');
  const [initialCategory, setInitialCategory] = useState<string | null>(null);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [selectedTechnicianId, setSelectedTechnicianId] = useState<
    string | null
  >(null);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null,
  );
  const [requestTrackingReturnScreen, setRequestTrackingReturnScreen] =
    useState<'myRequests' | 'notifications'>('myRequests');
  const [notificationsReturnScreen, setNotificationsReturnScreen] = useState<
    'home' | 'userProfile'
  >('home');
  const [notifications, setNotifications] = useState(demoNotifications);
  const [technicians, setTechnicians] =
    useState<DemoTechnician[]>(demoTechnicians);
  const [serviceRequests, setServiceRequests] =
    useState<DemoServiceRequest[]>(demoServiceRequests);
  const [transactions, setTransactions] =
    useState<DemoTransaction[]>(initialDemoTransactions);
  const [customerRatings, setCustomerRatings] = useState<DemoCustomerRating[]>(
    [],
  );
  const successfulPaymentRequestIds = useRef(
    new Set(
      initialDemoTransactions
        .filter(({ paymentStatus }) => paymentStatus === 'Simulated success')
        .map(({ requestId }) => requestId),
    ),
  );
  const ratedRequestIds = useRef(new Set<string>());
  const currentCustomerRequestIds = useMemo(
    () =>
      new Set(
        serviceRequests
          .filter(
            ({ customerId }) => customerId === DEMO_CURRENT_CUSTOMER_ID,
          )
          .map(({ id }) => id),
      ),
    [serviceRequests],
  );
  const customerNotifications = useMemo(
    () =>
      notifications.filter(
        ({ relatedRequestId }) =>
          !relatedRequestId ||
          currentCustomerRequestIds.has(relatedRequestId),
      ),
    [currentCustomerRequestIds, notifications],
  );
  const [complaints, setComplaints] =
    useState<DemoComplaint[]>(demoComplaints);
  const nextLocalRequestNumber = useRef(1);
  const nextLocalRatingNumber = useRef(1);
  const [managedRepairGuides, setManagedRepairGuides] =
    useState<RepairGuide[]>(repairGuides);
  const nextLocalGuideNumber = useRef(1);
  const approvedRepairGuides = useMemo(
    () => getApprovedRepairGuides(managedRepairGuides),
    [managedRepairGuides],
  );
  const customerEligibleTechnicians = useMemo(() => {
    const approvedTechnicians = technicians.filter(
      ({ approvalStatus }) => approvalStatus === 'Approved',
    );
    return repairCategories.flatMap(({ title }) => {
      const technician = getDemoTechnicianForCategory(
        title,
        approvedTechnicians,
      );
      return technician ? [technician] : [];
    });
  }, [technicians]);
  const [serviceRequestReturnScreen, setServiceRequestReturnScreen] = useState<
    'home' | 'technicianProfile'
  >('home');
  const [myRequestsReturnScreen, setMyRequestsReturnScreen] = useState<
    'home' | 'userProfile' | 'technicianProfile'
  >('home');
  const normalizedSearchText = searchText.trim().toLocaleLowerCase();
  const matchingCategories = useMemo(
    () =>
      repairCategories.filter((category) =>
        [category.title, category.subtitle, category.safetyNote ?? '']
          .join(' ')
          .toLocaleLowerCase()
          .includes(normalizedSearchText),
      ),
    [normalizedSearchText],
  );
  const matchingGuides = useMemo(
    () =>
      approvedRepairGuides.filter((guide) =>
        [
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
          ...guide.steps.map(
            ({ title, instruction }) => `${title} ${instruction}`,
          ),
          ...guide.amharic.steps.map(
            ({ title, instruction }) => `${title} ${instruction}`,
          ),
        ].some((value) =>
          value.toLocaleLowerCase().includes(normalizedSearchText),
        ),
      ),
    [approvedRepairGuides, normalizedSearchText],
  );

  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const unreadNotificationCount = useMemo(
    () => customerNotifications.filter(({ isRead }) => !isRead).length,
    [customerNotifications],
  );
  const activeCustomerRequests = useMemo(
    () =>
      serviceRequests.filter(
        ({ customerId, status }) =>
          customerId === DEMO_CURRENT_CUSTOMER_ID &&
          (status === 'Pending' ||
            status === 'Accepted' ||
            status === 'In Progress'),
      ),
    [serviceRequests],
  );
  const latestActiveRequest = activeCustomerRequests[0] ?? null;

  const returnHome = useCallback(() => {
    setCurrentScreen('home');
    setSelectedTab('Home');
  }, []);

  const returnFromMyRequests = useCallback(() => {
    if (myRequestsReturnScreen === 'userProfile') {
      setCurrentScreen('userProfile');
      setSelectedTab('Profile');
      return;
    }

    if (myRequestsReturnScreen === 'technicianProfile') {
      setCurrentScreen('technicianProfile');
      return;
    }

    returnHome();
  }, [myRequestsReturnScreen, returnHome]);

  const returnFromNotifications = useCallback(() => {
    if (notificationsReturnScreen === 'userProfile') {
      setCurrentScreen('userProfile');
      setSelectedTab('Profile');
      return;
    }

    returnHome();
  }, [notificationsReturnScreen, returnHome]);

  const switchWorkspaceRole = useCallback(
    (role: WorkspaceRole) => {
      if (role === 'customer') {
        returnHome();
      } else if (role === 'technician') {
        setCurrentScreen('technicianDashboard');
      } else {
        setCurrentScreen('adminDashboard');
      }
    },
    [returnHome],
  );

  useEffect(() => {
    if (
      Platform.OS !== 'android' ||
      currentScreen === 'home' ||
      currentScreen === 'welcome' ||
      currentScreen === 'serviceRequest' ||
      currentScreen === 'payment'
    ) {
      return;
    }

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (currentScreen === 'accountTypeSelection') {
          setCurrentScreen(accountTypeSelectionReturnScreen);
        } else if (currentScreen === 'register') {
          setCurrentScreen('accountTypeSelection');
        } else if (currentScreen === 'login') {
          if (loginReturnScreen === 'home') {
            returnHome();
          } else if (loginReturnScreen === 'register') {
            setCurrentScreen('register');
          } else {
            setCurrentScreen('welcome');
          }
        } else if (currentScreen === 'guide') {
          setCurrentScreen('categories');
        } else if (currentScreen === 'assistant') {
          setCurrentScreen('home');
          setSelectedTab('Home');
        } else if (currentScreen === 'technicians') {
          if (technicianListingReturnScreen === 'guide') {
            setCurrentScreen('guide');
          } else {
            returnHome();
          }
        } else if (currentScreen === 'technicianDashboard') {
          returnHome();
        } else if (currentScreen === 'adminDashboard') {
          returnHome();
        } else if (currentScreen === 'technicianProfile') {
          setCurrentScreen('technicians');
        } else if (currentScreen === 'myRequests') {
          returnFromMyRequests();
        } else if (currentScreen === 'requestTracking') {
          setCurrentScreen(requestTrackingReturnScreen);
        } else if (currentScreen === 'userProfile') {
          returnHome();
        } else if (currentScreen === 'notifications') {
          returnFromNotifications();
        } else {
          setCurrentScreen('home');
          setSelectedTab('Home');
        }
        return true;
      },
    );

    return () => subscription.remove();
  }, [
    currentScreen,
    accountTypeSelectionReturnScreen,
    loginReturnScreen,
    requestTrackingReturnScreen,
    returnFromMyRequests,
    returnFromNotifications,
    returnHome,
    technicianListingReturnScreen,
  ]);

  const openLogin = (
    returnScreen: 'welcome' | 'home' | 'register',
    accountType: AccountRole = selectedAccountType ?? 'customer',
  ) => {
    setSelectedAccountType(accountType);
    setLoginReturnScreen(returnScreen);
    setCurrentScreen('login');
  };

  const openAccountTypeSelection = (
    returnScreen: 'welcome' | 'login',
    mode: 'login' | 'register',
  ) => {
    setSelectedAccountType(null);
    setAccountTypeSelectionReturnScreen(returnScreen);
    setAccountTypeSelectionMode(mode);
    setCurrentScreen('accountTypeSelection');
  };

  const openRegistration = (accountType: AccountType) => {
    setSelectedAccountType(accountType);
    setCurrentScreen('register');
  };

  const openCategories = (categoryName: string | null = null) => {
    setInitialCategory(categoryName);
    setCurrentScreen('categories');
  };

  const openGuide = (guideId: string) => {
    setSelectedGuideId(guideId);
    setCurrentScreen('guide');
  };

  const openTechnicians = (
    returnScreen: 'home' | 'guide' = 'home',
    categoryName: string | null = null,
  ) => {
    setTechnicianListingReturnScreen(returnScreen);
    setInitialCategory(categoryName);
    setCurrentScreen('technicians');
  };

  const openAIAssistant = () => {
    setSelectedTab('AI Assistant');
    setCurrentScreen('assistant');
  };

  const openServiceRequest = (
    returnScreen: 'home' | 'technicianProfile',
    technicianId: string | null = null,
  ) => {
    setServiceRequestReturnScreen(returnScreen);
    setSelectedTechnicianId(technicianId);
    setCurrentScreen('serviceRequest');
  };

  const updateTechnicianApproval = (
    technicianId: string,
    approvalStatus: DemoTechnicianApprovalStatus,
  ) => {
    setTechnicians((currentTechnicians) =>
      currentTechnicians.map((technician) =>
        technician.id === technicianId
          ? { ...technician, approvalStatus }
          : technician,
      ),
    );
  };

  const createServiceRequest = (request: NewDemoServiceRequest) => {
    const now = new Date();
    const requestDate = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-');
    const requestId = `FM-LOCAL-${Date.now().toString(36).toUpperCase()}-${nextLocalRequestNumber.current}`;
    nextLocalRequestNumber.current += 1;

    setServiceRequests((currentRequests) => [
      {
        ...request,
        id: requestId,
        customerId: DEMO_CURRENT_CUSTOMER_ID,
        requestDate,
        status: 'Pending',
      },
      ...currentRequests,
    ]);
    setSelectedRequestId(requestId);
    return requestId;
  };

  const openMyRequests = (
    returnScreen: 'home' | 'userProfile' | 'technicianProfile' = 'home',
  ) => {
    setSelectedTab('Requests');
    setMyRequestsReturnScreen(returnScreen);
    setCurrentScreen('myRequests');
  };

  const openRequestTracking = (
    requestId: string,
    returnScreen: 'myRequests' | 'notifications' = 'myRequests',
  ) => {
    const request = serviceRequests.find(({ id }) => id === requestId);
    if (!request || request.customerId !== DEMO_CURRENT_CUSTOMER_ID) return;

    setSelectedRequestId(requestId);
    setRequestTrackingReturnScreen(returnScreen);
    setCurrentScreen('requestTracking');
  };

  const openPayment = () => {
    const request = serviceRequests.find(
      ({ id, customerId }) =>
        id === selectedRequestId && customerId === DEMO_CURRENT_CUSTOMER_ID,
    );
    if (
      !request ||
      request.status !== 'Completed' ||
      !request.technicianId
    ) {
      return;
    }

    setCurrentScreen('payment');
  };

  const recordDemoPayment = (
    requestId: string,
    submission: DemoPaymentSubmission,
  ) => {
    const request = serviceRequests.find(
      ({ id, customerId }) =>
        id === requestId && customerId === DEMO_CURRENT_CUSTOMER_ID,
    );
    if (
      requestId !== selectedRequestId ||
      !request ||
      request.status !== 'Completed' ||
      !request.technicianId ||
      !Number.isFinite(submission.serviceAmount) ||
      submission.serviceAmount <= 0 ||
      transactions.some(({ id }) => id === submission.id)
    ) {
      return false;
    }

    if (
      submission.paymentStatus === 'Simulated success' &&
      successfulPaymentRequestIds.current.has(request.id)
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
    const transaction: DemoTransaction = {
      ...submission,
      requestId: request.id,
      customerId: request.customerId,
      technicianId: request.technicianId,
      paymentDate,
    };

    if (submission.paymentStatus === 'Simulated success') {
      successfulPaymentRequestIds.current.add(request.id);
    }
    setTransactions((currentTransactions) => [
      transaction,
      ...currentTransactions,
    ]);
    return true;
  };

  const submitCustomerRating = (
    requestId: string,
    rating: DemoCustomerRating['rating'],
    feedback: string,
  ) => {
    const request = serviceRequests.find(
      ({ id, customerId }) =>
        id === requestId && customerId === DEMO_CURRENT_CUSTOMER_ID,
    );
    if (
      !request ||
      request.status !== 'Completed' ||
      !request.technicianId ||
      ratedRequestIds.current.has(request.id) ||
      customerRatings.some(({ requestId: ratedRequestId }) =>
        ratedRequestId === request.id,
      )
    ) {
      return false;
    }

    const now = new Date();
    const newRating: DemoCustomerRating = {
      id: `FM-LOCAL-RATING-${Date.now().toString(36).toUpperCase()}-${nextLocalRatingNumber.current}`,
      requestId: request.id,
      customerId: request.customerId,
      technicianId: request.technicianId,
      rating,
      feedback: feedback.trim(),
      submittedAt: now.toISOString(),
    };
    nextLocalRatingNumber.current += 1;
    ratedRequestIds.current.add(request.id);
    setCustomerRatings((currentRatings) => [newRating, ...currentRatings]);
    return true;
  };

  const updateTechnicianDemoRequest = (
    requestId: string,
    status: DemoServiceRequestStatus,
    technicianId: string | null,
  ) => {
    setServiceRequests((currentRequests) => {
      const request = currentRequests.find(({ id }) => id === requestId);
      if (!request) return currentRequests;

      const assignedTechnicianId =
        status === 'Accepted' && !technicianId && !request.technicianId
          ? getDemoTechnicianForCategory(
              request.category,
              customerEligibleTechnicians,
            )?.id ?? null
          : technicianId;

      return currentRequests.map((currentRequest) =>
        currentRequest.id === requestId
          ? {
              ...currentRequest,
              status,
              technicianId: assignedTechnicianId,
            }
          : currentRequest,
      );
    });
  };

  const addAdminRepairGuide = (guide: Omit<RepairGuide, 'id'>) => {
    const id = `admin-guide-${Date.now().toString(36)}-${nextLocalGuideNumber.current}`;
    nextLocalGuideNumber.current += 1;
    setManagedRepairGuides((current) => [...current, { ...guide, id }]);
  };

  const updateAdminRepairGuide = (guide: RepairGuide) => {
    setManagedRepairGuides((current) =>
      current.map((item) => (item.id === guide.id ? guide : item)),
    );
  };

  const updateAdminRepairGuideApproval = (
    guideId: string,
    approvalStatus: RepairGuideApprovalStatus,
  ) => {
    setManagedRepairGuides((current) =>
      current.map((guide) =>
        guide.id === guideId ? { ...guide, approvalStatus } : guide,
      ),
    );
  };

  const deleteAdminRepairGuide = (guideId: string) => {
    setManagedRepairGuides((current) =>
      current.filter((guide) => guide.id !== guideId),
    );
  };

  const updateAdminComplaint = (
    complaintId: string,
    update: DemoComplaintUpdate,
  ) => {
    setComplaints((current) =>
      current.map((complaint) =>
        complaint.id === complaintId
          ? { ...complaint, ...update }
          : complaint,
      ),
    );
  };

  const openNotifications = (
    returnScreen: 'home' | 'userProfile' = 'home',
  ) => {
    setNotificationsReturnScreen(returnScreen);
    setCurrentScreen('notifications');
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications((currentNotifications) =>
      currentNotifications.map((notification) =>
        notification.id === notificationId
          ? { ...notification, isRead: true }
          : notification,
      ),
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((currentNotifications) =>
      currentNotifications.map((notification) => ({
        ...notification,
        isRead: true,
      })),
    );
  };

  const dismissNotification = (notificationId: string) => {
    setNotifications((currentNotifications) =>
      currentNotifications.filter(
        (notification) => notification.id !== notificationId,
      ),
    );
  };

  const selectedRequest =
    serviceRequests.find(
      ({ id, customerId }) =>
        id === selectedRequestId && customerId === DEMO_CURRENT_CUSTOMER_ID,
    ) ?? null;
  const selectedRequestRating = selectedRequest
    ? customerRatings.find(
        ({ requestId }) => requestId === selectedRequest.id,
      ) ?? null
    : null;
  const selectedRequestSuccessfulPayment = selectedRequest
    ? transactions.find(
        ({ requestId, paymentStatus }) =>
          requestId === selectedRequest.id &&
          paymentStatus === 'Simulated success',
      ) ?? null
    : null;

  const showRegistrationDemoMessage = (
    registration: DemoAccountRegistration,
  ) => {
    const message =
      registration.accountType === 'technician'
        ? 'This is a frontend demo. Technician registration is not connected, and no account or profile details were saved. Admin verification was not performed.'
        : 'This is a frontend demo. Customer registration is not connected, and no account or profile details were saved.';

    if (Platform.OS === 'web') {
      window.alert(`Registration demo\n\n${message}`);
      return;
    }

    Alert.alert('Registration demo', message);
  };

  if (currentScreen === 'welcome') {
    return (
      <WelcomeScreen
        onLogin={() => openAccountTypeSelection('welcome', 'login')}
        onRegister={() => openAccountTypeSelection('welcome', 'register')}
        onExploreRole={switchWorkspaceRole}
      />
    );
  }

  if (currentScreen === 'accountTypeSelection') {
    return (
      <AccountTypeSelectionScreen
        selectedAccountType={selectedAccountType}
        onSelectAccountType={setSelectedAccountType}
        mode={accountTypeSelectionMode}
        onContinue={(accountType) => {
          if (accountTypeSelectionMode === 'login') {
            openLogin(
              accountTypeSelectionReturnScreen === 'login'
                ? 'welcome'
                : accountTypeSelectionReturnScreen,
              accountType,
            );
          } else if (accountType !== 'admin') {
            openRegistration(accountType);
          }
        }}
        onBack={() => setCurrentScreen(accountTypeSelectionReturnScreen)}
      />
    );
  }

  if (currentScreen === 'login') {
    return (
      <LoginScreen
        accountType={selectedAccountType ?? 'customer'}
        onLogin={() => {
          if (selectedAccountType === 'admin') {
            setCurrentScreen('adminDashboard');
          } else if (selectedAccountType === 'technician') {
            setCurrentScreen('technicianDashboard');
          } else {
            returnHome();
          }
        }}
        onRegister={() => {
          if (selectedAccountType && selectedAccountType !== 'admin') {
            setCurrentScreen('register');
          } else {
            openAccountTypeSelection('login', 'register');
          }
        }}
        onBack={() => {
          if (loginReturnScreen === 'home') {
            returnHome();
          } else if (loginReturnScreen === 'register') {
            setCurrentScreen('register');
          } else {
            setCurrentScreen('welcome');
          }
        }}
        onExplore={returnHome}
      />
    );
  }

  if (currentScreen === 'register') {
    return (
      <RegisterScreen
        accountType={
          selectedAccountType === 'technician' ? 'technician' : 'customer'
        }
        onLogin={() =>
          openLogin('register', selectedAccountType ?? 'customer')
        }
        onRegister={showRegistrationDemoMessage}
        onBack={() => setCurrentScreen('accountTypeSelection')}
      />
    );
  }

  if (currentScreen === 'categories') {
    return (
      <RepairCategoriesScreen
        guides={approvedRepairGuides}
        initialSelectedCategory={initialCategory}
        onBack={returnHome}
        onSelectGuide={openGuide}
      />
    );
  }

  if (currentScreen === 'guide') {
    return (
      <RepairGuideDetailsScreen
        key={selectedGuideId ?? 'none'}
        guideId={selectedGuideId ?? ''}
        guides={approvedRepairGuides}
        onBack={() => setCurrentScreen('categories')}
        onFindTechnician={(categoryName) =>
          openTechnicians('guide', categoryName)
        }
        onProblemSolved={() => setCurrentScreen('categories')}
      />
    );
  }

  if (currentScreen === 'assistant') {
    return <AIAssistantScreen onBack={returnHome} />;
  }

  if (currentScreen === 'technicians') {
    return (
      <TechnicianListingScreen
        technicians={customerEligibleTechnicians}
        initialCategory={initialCategory}
        onBack={() => {
          if (technicianListingReturnScreen === 'guide') {
            setCurrentScreen('guide');
          } else {
            returnHome();
          }
        }}
        onSelectTechnician={(technicianId) => {
          setSelectedTechnicianId(technicianId);
          setCurrentScreen('technicianProfile');
        }}
      />
    );
  }

  if (currentScreen === 'technicianDashboard') {
    return (
      <TechnicianDashboardScreen
        technicians={technicians}
        requests={serviceRequests}
        onBack={returnHome}
        onSwitchRole={switchWorkspaceRole}
        onUpdateRequest={updateTechnicianDemoRequest}
      />
    );
  }

  if (currentScreen === 'adminDashboard') {
    return (
      <AdminDashboardScreen
        technicians={technicians}
        requests={serviceRequests}
        transactions={transactions}
        complaints={complaints}
        guides={managedRepairGuides}
        onBack={returnHome}
        onSwitchRole={switchWorkspaceRole}
        onUpdateRequest={updateTechnicianDemoRequest}
        onAddGuide={addAdminRepairGuide}
        onUpdateGuide={updateAdminRepairGuide}
        onUpdateGuideApproval={updateAdminRepairGuideApproval}
        onDeleteGuide={deleteAdminRepairGuide}
        onUpdateComplaint={updateAdminComplaint}
        onUpdateTechnicianApproval={updateTechnicianApproval}
      />
    );
  }

  if (currentScreen === 'technicianProfile') {
    return (
      <TechnicianProfileScreen
        technicians={customerEligibleTechnicians}
        technicianId={selectedTechnicianId}
        customerRatings={customerRatings}
        onBack={() => setCurrentScreen('technicians')}
        onRequestService={() =>
          openServiceRequest('technicianProfile', selectedTechnicianId)
        }
      />
    );
  }

  if (currentScreen === 'serviceRequest') {
    return (
      <ServiceRequestScreen
        technicians={customerEligibleTechnicians}
        selectedTechnicianId={selectedTechnicianId}
        onBack={() => setCurrentScreen(serviceRequestReturnScreen)}
        onSubmit={createServiceRequest}
        onViewRequests={() => openMyRequests(serviceRequestReturnScreen)}
      />
    );
  }

  if (currentScreen === 'userProfile') {
    return (
      <UserProfileScreen
        onBack={returnHome}
        onOpenRequests={() => openMyRequests('userProfile')}
        onOpenNotifications={() => openNotifications('userProfile')}
        onSignOut={() => {
          setSelectedTab('Home');
          openLogin('home');
        }}
      />
    );
  }

  if (currentScreen === 'myRequests') {
    return (
      <MyServiceRequestsScreen
        requests={serviceRequests}
        customerId={DEMO_CURRENT_CUSTOMER_ID}
        onBack={returnFromMyRequests}
        onSelectRequest={openRequestTracking}
        backLabel={
          myRequestsReturnScreen === 'userProfile'
            ? 'ΓåÉ Profile'
            : myRequestsReturnScreen === 'technicianProfile'
              ? 'ΓåÉ Technician'
              : 'ΓåÉ Home'
        }
      />
    );
  }

  if (currentScreen === 'requestTracking') {
    return (
      <RequestTrackingScreen
        request={selectedRequest}
        rating={selectedRequestRating}
        onBack={() => setCurrentScreen(requestTrackingReturnScreen)}
        onOpenPayment={openPayment}
        onSubmitRating={submitCustomerRating}
      />
    );
  }

  if (currentScreen === 'payment') {
    return (
      <PaymentScreen
        request={selectedRequest}
        existingSuccessfulPayment={selectedRequestSuccessfulPayment}
        onBack={() => setCurrentScreen('requestTracking')}
        onCompletePayment={recordDemoPayment}
      />
    );
  }

  if (currentScreen === 'notifications') {
    return (
      <NotificationsScreen
        notifications={customerNotifications}
        onBack={returnFromNotifications}
        onMarkRead={markNotificationRead}
        onMarkAllRead={markAllNotificationsRead}
        onDismiss={dismissNotification}
        onOpenTracking={(requestId) =>
          openRequestTracking(requestId, 'notifications')
        }
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <RoleSwitcherBar
        currentRole="customer"
        onOpenWelcome={() => setCurrentScreen('welcome')}
        onSelectRole={switchWorkspaceRole}
      />
      <View style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <View style={styles.brand}>
                <View style={styles.logo}>
                  <Text style={styles.logoIcon}>≡ƒöº</Text>
                </View>
                <View>
                  <Text style={styles.brandName}>FixMate</Text>
                  <Text style={styles.brandLocation}>Dilla, Ethiopia</Text>
                </View>
              </View>
              <Pressable
                accessibilityLabel={
                  unreadNotificationCount > 0
                    ? `Notifications, ${unreadNotificationCount} unread`
                    : 'Notifications'
                }
                accessibilityRole="button"
                onPress={() => openNotifications('home')}
                style={({ pressed }) => [
                  styles.notificationButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.notificationIcon}>≡ƒöö</Text>
                {unreadNotificationCount > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>
                      {unreadNotificationCount > 9
                        ? '9+'
                        : unreadNotificationCount}
                    </Text>
                  </View>
                )}
              </Pressable>
            </View>

            <Text style={styles.welcome}>
              Find the right solution for your repair.
            </Text>
            <Text style={styles.intro}>
              Follow safety-first DIY guides or book a trusted local technician.
            </Text>

            {latestActiveRequest && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Track active request ${latestActiveRequest.problemTitle}`}
                onPress={() =>
                  openRequestTracking(latestActiveRequest.id, 'myRequests')
                }
                style={({ pressed }) => [
                  styles.activeRequestBanner,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.activeRequestTop}>
                  <View style={styles.activeRequestTitleRow}>
                    <Text style={styles.activeRequestEyebrow}>
                      ACTIVE REQUEST ┬╖ {latestActiveRequest.id}
                    </Text>
                    <StatusPill label={latestActiveRequest.status} compact />
                  </View>
                  <Text style={styles.activeRequestTitle}>
                    {latestActiveRequest.problemTitle}
                  </Text>
                  <Text style={styles.activeRequestMeta}>
                    {latestActiveRequest.category} ┬╖ Preferred{' '}
                    {latestActiveRequest.preferredServiceDate}
                  </Text>
                </View>
                <Text style={styles.activeRequestAction}>Track ΓåÆ</Text>
              </Pressable>
            )}

            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>≡ƒöì</Text>
              <TextInput
                accessibilityLabel="Search repairs"
                onChangeText={setSearchText}
                placeholder="Search problem (e.g. stove, switch, leak)..."
                placeholderTextColor={themeColors.textMuted}
                returnKeyType="search"
                style={styles.searchInput}
                value={searchText}
              />
              {searchText.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear repair search"
                  hitSlop={8}
                  onPress={() => setSearchText('')}
                  style={styles.clearSearchButton}
                >
                  <Text style={styles.clearSearchText}>├ù</Text>
                </Pressable>
              )}
            </View>

            {normalizedSearchText.length === 0 && (
              <View style={styles.quickChipsRow}>
                <Text style={styles.quickChipsLabel}>Popular:</Text>
                {quickSearchSuggestions.map((suggestion) => (
                  <Pressable
                    key={suggestion}
                    accessibilityRole="button"
                    onPress={() => setSearchText(suggestion)}
                    style={({ pressed }) => [
                      styles.quickChip,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.quickChipText}>{suggestion}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {normalizedSearchText.length > 0 && (
              <View style={styles.searchResults}>
                <View style={styles.searchResultsHeading}>
                  <Text style={styles.searchResultsTitle}>Search results</Text>
                  <Text style={styles.searchResultsCount}>
                    {matchingCategories.length + matchingGuides.length} found
                  </Text>
                </View>
                {matchingCategories.length > 0 && (
                  <View style={styles.searchResultGroup}>
                    <Text style={styles.searchResultGroupTitle}>
                      Categories
                    </Text>
                    {matchingCategories.map((category) => (
                      <Pressable
                        accessibilityRole="button"
                        key={category.title}
                        onPress={() => {
                          setSelectedCategory(category.title);
                          openCategories(category.title);
                        }}
                        style={({ pressed }) => [
                          styles.searchResultCard,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.searchResultIcon}>
                          {category.icon}
                        </Text>
                        <View style={styles.searchResultCopy}>
                          <Text style={styles.searchResultTitle}>
                            {category.title}
                          </Text>
                          <Text style={styles.searchResultDescription}>
                            {category.subtitle}
                          </Text>
                        </View>
                        <Text style={styles.searchResultArrow}>ΓÇ║</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
                {matchingGuides.length > 0 && (
                  <View style={styles.searchResultGroup}>
                    <Text style={styles.searchResultGroupTitle}>
                      Repair guides
                    </Text>
                    {matchingGuides.map((guide) => (
                      <Pressable
                        accessibilityRole="button"
                        key={guide.id}
                        onPress={() => {
                          setSelectedCategory(guide.category);
                          setInitialCategory(guide.category);
                          openGuide(guide.id);
                        }}
                        style={({ pressed }) => [
                          styles.searchResultCard,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.searchResultIcon}>
                          {guide.categoryIcon}
                        </Text>
                        <View style={styles.searchResultCopy}>
                          <Text style={styles.searchResultTitle}>
                            {guide.title}
                          </Text>
                          <Text style={styles.searchResultCategory}>
                            {guide.category}
                          </Text>
                          <Text style={styles.searchResultDescription}>
                            {guide.summary}
                          </Text>
                        </View>
                        <Text style={styles.searchResultArrow}>ΓÇ║</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
                {matchingCategories.length === 0 &&
                  matchingGuides.length === 0 && (
                    <View style={styles.searchEmptyState}>
                      <Text style={styles.searchEmptyTitle}>
                        No matching repairs yet
                      </Text>
                      <Text style={styles.searchEmptyDescription}>
                        Try another search, ask FixMate AI, or request a local
                        technician.
                      </Text>
                    </View>
                  )}
              </View>
            )}

            <View
              style={[
                styles.primaryPathways,
                isWide && styles.primaryPathwaysWide,
              ]}
            >
              <Pressable
                accessibilityRole="button"
                onPress={() => openCategories()}
                style={({ pressed }) => [
                  styles.pathwayCard,
                  styles.pathwayCardGuides,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.pathwayIconTeal}>
                  <Text style={styles.pathwayIconText}>≡ƒôÿ</Text>
                </View>
                <View style={styles.pathwayCopy}>
                  <Text style={styles.pathwayTitle}>DIY Repair Guides</Text>
                  <Text style={styles.pathwaySubtitle}>
                    Safety-first steps & Amharic/English videos
                  </Text>
                </View>
                <Text style={styles.pathwayArrowTeal}>ΓåÆ</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => openServiceRequest('home')}
                style={({ pressed }) => [
                  styles.pathwayCard,
                  styles.pathwayCardRequest,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.pathwayIconBlue}>
                  <Text style={styles.pathwayIconText}>≡ƒöº</Text>
                </View>
                <View style={styles.pathwayCopy}>
                  <Text style={styles.pathwayTitle}>Request a Technician</Text>
                  <Text style={styles.pathwaySubtitle}>
                    Describe your issue & match with local help
                  </Text>
                </View>
                <Text style={styles.pathwayArrowBlue}>ΓåÆ</Text>
              </Pressable>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Explore by category</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openCategories()}
                  style={({ pressed }) => pressed && styles.pressed}
                >
                  <Text style={styles.sectionHint}>Browse all ΓåÆ</Text>
                </Pressable>
              </View>
              <View style={styles.categoryGrid}>
                {repairCategories.map((category) => {
                  const isSelected = selectedCategory === category.title;
                  const guideCount = approvedRepairGuides.filter(
                    (g) => g.category === category.title,
                  ).length;

                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      key={category.title}
                      onPress={() => {
                        setSelectedCategory(category.title);
                        openCategories(category.title);
                      }}
                      style={({ pressed }) => [
                        styles.categoryCard,
                        isWide && styles.categoryCardWide,
                        isSelected && styles.categoryCardSelected,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View style={styles.categoryTopRow}>
                        <Text style={styles.categoryIcon}>{category.icon}</Text>
                        <View style={styles.categoryCountPill}>
                          <Text style={styles.categoryCountText}>
                            {guideCount}{' '}
                            {guideCount === 1 ? 'guide' : 'guides'}
                          </Text>
                        </View>
                      </View>
                      <Text
                        style={[
                          styles.categoryName,
                          isSelected && styles.categoryNameSelected,
                        ]}
                      >
                        {category.title}
                      </Text>
                      <Text numberOfLines={2} style={styles.categorySubtitle}>
                        {category.subtitle}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={[styles.lowerGrid, isWide && styles.lowerGridWide]}>
              <View style={[styles.section, isWide && styles.lowerColumn]}>
                <View style={styles.sectionHeading}>
                  <Text style={styles.sectionTitle}>
                    Recommended Technicians
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => openTechnicians()}
                    style={({ pressed }) => pressed && styles.pressed}
                  >
                    <Text style={styles.sectionHint}>View all ΓåÆ</Text>
                  </Pressable>
                </View>
                {customerEligibleTechnicians.slice(0, 2).map((technician) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`View demo profile for ${technician.fullName}`}
                    accessibilityHint="Opens this technician's demo profile"
                    key={technician.id}
                    onPress={() => {
                      setSelectedTechnicianId(technician.id);
                      setCurrentScreen('technicianProfile');
                    }}
                    style={({ pressed }) => [
                      styles.technicianCard,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.technicianTopRow}>
                      <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                          {technician.initials}
                        </Text>
                      </View>
                      <View style={styles.technicianDetails}>
                        <Text style={styles.technicianName}>
                          {technician.fullName}
                        </Text>
                        <Text style={styles.technicianSpecialty}>
                          {technician.specialty}
                        </Text>
                      </View>
                      <View style={styles.demoBadge}>
                        <Text style={styles.demoBadgeText}>DEMO</Text>
                      </View>
                    </View>
                    <View style={styles.technicianMeta}>
                      <Text style={styles.rating}>Γÿà {technician.rating}</Text>
                      <Text style={styles.location}>{technician.location}</Text>
                    </View>
                  </Pressable>
                ))}
                <Text style={styles.demoDisclaimer}>
                  Sample technician profiles for demo preview only.
                </Text>
              </View>

              <View style={[styles.section, isWide && styles.lowerColumn]}>
                <View style={styles.assistantCard}>
                  <View style={styles.assistantIcon}>
                    <Text style={styles.assistantSparkle}>Γ£ª</Text>
                  </View>
                  <Text style={styles.assistantTitle}>
                    FixMate AI Repair Assistant
                  </Text>
                  <Text style={styles.assistantDescription}>
                    Not sure where to start? Describe what happened and explore
                    safe troubleshooting steps.
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={openAIAssistant}
                    style={({ pressed }) => [
                      styles.assistantButton,
                      pressed && styles.assistantButtonPressed,
                    ]}
                  >
                    <Text style={styles.assistantButtonText}>
                      Ask FixMate AI
                    </Text>
                    <Text style={styles.assistantButtonArrow}>ΓåÆ</Text>
                  </Pressable>
                  <Text style={styles.assistantDisclaimer}>
                    Preview assistant ┬╖ safety-first demo guidance
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.navigationWrap}>
          <View style={styles.navigation}>
            {navigationItems.map((item) => {
              const isSelected = selectedTab === item.label;
              const showRequestsBadge =
                item.label === 'Requests' && activeCustomerRequests.length > 0;

              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  key={item.label}
                  onPress={() => {
                    if (item.label === 'Profile') {
                      setSelectedTab('Profile');
                      setCurrentScreen('userProfile');
                      return;
                    }

                    if (item.label === 'AI Assistant') {
                      openAIAssistant();
                      return;
                    }

                    if (item.label === 'Requests') {
                      openMyRequests();
                      return;
                    }

                    setSelectedTab(item.label);
                    setCurrentScreen('home');
                  }}
                  style={({ pressed }) => [
                    styles.navigationItem,
                    isSelected && styles.navigationItemSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.navIconWrap}>
                    <Text
                      style={[
                        styles.navigationIcon,
                        isSelected && styles.navigationIconSelected,
                      ]}
                    >
                      {item.icon}
                    </Text>
                    {showRequestsBadge && (
                      <View style={styles.navCountBadge}>
                        <Text style={styles.navCountBadgeText}>
                          {activeCustomerRequests.length}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.navigationLabel,
                      isSelected && styles.navigationLabelSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: themeColors.bg,
    flex: 1,
  },
  screen: {
    backgroundColor: themeColors.bg,
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 28,
  },
  content: {
    alignSelf: 'center',
    maxWidth: 1040,
    paddingHorizontal: 20,
    paddingTop: 18,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  brand: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  logo: {
    alignItems: 'center',
    backgroundColor: themeColors.navy,
    borderRadius: 13,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  logoIcon: {
    fontSize: 22,
  },
  brandName: {
    color: themeColors.navy,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandLocation: {
    color: themeColors.textMuted,
    fontSize: typography.caption,
    fontWeight: '600',
  },
  notificationButton: {
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    borderColor: themeColors.border,
    borderRadius: 14,
    borderWidth: 1,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  notificationIcon: {
    fontSize: 22,
  },
  notificationBadge: {
    alignItems: 'center',
    backgroundColor: themeColors.primary,
    borderColor: themeColors.surface,
    borderRadius: radii.pill,
    borderWidth: 2,
    height: 20,
    justifyContent: 'center',
    minWidth: 20,
    paddingHorizontal: 4,
    position: 'absolute',
    right: -4,
    top: -4,
  },
  notificationBadgeText: {
    color: themeColors.white,
    fontSize: 10,
    fontWeight: '800',
  },
  welcome: {
    color: themeColors.navy,
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -0.7,
    lineHeight: 36,
    maxWidth: 560,
  },
  intro: {
    color: themeColors.textSecondary,
    fontSize: typography.body,
    lineHeight: 22,
    marginTop: 6,
  },
  activeRequestBanner: {
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    borderColor: themeColors.primaryBorder,
    borderLeftColor: themeColors.primary,
    borderLeftWidth: 4,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    padding: 16,
    gap: 12,
  },
  activeRequestTop: {
    flex: 1,
  },
  activeRequestTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activeRequestEyebrow: {
    color: themeColors.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  activeRequestTitle: {
    color: themeColors.navy,
    fontSize: typography.subtitle,
    fontWeight: '800',
    marginTop: 6,
  },
  activeRequestMeta: {
    color: themeColors.textSecondary,
    fontSize: typography.caption,
    marginTop: 3,
  },
  activeRequestAction: {
    color: themeColors.primary,
    fontSize: typography.bodySmall,
    fontWeight: '800',
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    borderColor: themeColors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    height: 54,
    marginTop: 18,
    paddingHorizontal: 15,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  searchInput: {
    color: themeColors.text,
    flex: 1,
    fontSize: typography.body,
    height: '100%',
    paddingVertical: 0,
  },
  clearSearchButton: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    marginLeft: 8,
    width: 36,
  },
  clearSearchText: {
    color: themeColors.textSecondary,
    fontSize: 24,
    lineHeight: 28,
  },
  quickChipsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  quickChipsLabel: {
    color: themeColors.textMuted,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  quickChip: {
    backgroundColor: themeColors.surface,
    borderColor: themeColors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  quickChipText: {
    color: themeColors.navy,
    fontSize: typography.caption,
    fontWeight: '600',
  },
  searchResults: {
    backgroundColor: themeColors.surface,
    borderColor: themeColors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    marginTop: 12,
    padding: 16,
  },
  searchResultsHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  searchResultsTitle: {
    color: themeColors.navy,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
  searchResultsCount: {
    color: themeColors.textSecondary,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  searchResultGroup: {
    marginTop: 12,
  },
  searchResultGroupTitle: {
    color: themeColors.textSecondary,
    fontSize: typography.caption,
    fontWeight: '700',
    marginBottom: 6,
  },
  searchResultCard: {
    alignItems: 'center',
    backgroundColor: themeColors.bg,
    borderColor: themeColors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 8,
    minHeight: 62,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchResultIcon: {
    fontSize: 23,
    marginRight: 10,
  },
  searchResultCopy: {
    flex: 1,
  },
  searchResultTitle: {
    color: themeColors.navy,
    fontSize: typography.bodySmall,
    fontWeight: '700',
  },
  searchResultCategory: {
    color: themeColors.primary,
    fontSize: typography.caption,
    fontWeight: '700',
    marginTop: 2,
  },
  searchResultDescription: {
    color: themeColors.textSecondary,
    fontSize: typography.caption,
    lineHeight: 17,
    marginTop: 3,
  },
  searchResultArrow: {
    color: themeColors.textSecondary,
    fontSize: 22,
    marginLeft: 8,
  },
  searchEmptyState: {
    alignItems: 'center',
    backgroundColor: themeColors.bg,
    borderRadius: radii.md,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  searchEmptyTitle: {
    color: themeColors.navy,
    fontSize: typography.body,
    fontWeight: '700',
  },
  searchEmptyDescription: {
    color: themeColors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 19,
    marginTop: 5,
    textAlign: 'center',
  },
  primaryPathways: {
    flexDirection: 'column',
    gap: 12,
    marginTop: 20,
  },
  primaryPathwaysWide: {
    flexDirection: 'row',
  },
  pathwayCard: {
    alignItems: 'center',
    borderRadius: radii.lg,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    minHeight: 78,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  pathwayCardGuides: {
    backgroundColor: themeColors.tealSoft,
    borderColor: themeColors.tealBorder,
  },
  pathwayCardRequest: {
    backgroundColor: themeColors.primarySoft,
    borderColor: themeColors.primaryBorder,
  },
  pathwayIconTeal: {
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    borderRadius: radii.md,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  pathwayIconBlue: {
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    borderRadius: radii.md,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  pathwayIconText: {
    fontSize: 22,
  },
  pathwayCopy: {
    flex: 1,
  },
  pathwayTitle: {
    color: themeColors.navy,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
  pathwaySubtitle: {
    color: themeColors.textSecondary,
    fontSize: typography.caption,
    lineHeight: 17,
    marginTop: 3,
  },
  pathwayArrowTeal: {
    color: themeColors.teal,
    fontSize: 20,
    fontWeight: '800',
  },
  pathwayArrowBlue: {
    color: themeColors.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  section: {
    marginTop: 28,
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    color: themeColors.navy,
    flexShrink: 1,
    fontSize: typography.sectionTitle,
    fontWeight: '800',
  },
  sectionHint: {
    color: themeColors.primary,
    fontSize: typography.bodySmall,
    fontWeight: '700',
    marginLeft: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    backgroundColor: themeColors.surface,
    borderColor: themeColors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    minHeight: 112,
    padding: 14,
    width: '48%',
    flexGrow: 1,
  },
  categoryCardWide: {
    width: '23%',
  },
  categoryCardSelected: {
    backgroundColor: themeColors.primarySoft,
    borderColor: themeColors.primary,
  },
  categoryTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  categoryIcon: {
    fontSize: 26,
  },
  categoryCountPill: {
    backgroundColor: themeColors.surfaceSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryCountText: {
    color: themeColors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  categoryName: {
    color: themeColors.navy,
    fontSize: typography.body,
    fontWeight: '800',
  },
  categoryNameSelected: {
    color: themeColors.primary,
  },
  categorySubtitle: {
    color: themeColors.textSecondary,
    fontSize: typography.caption,
    lineHeight: 17,
    marginTop: 4,
  },
  lowerGrid: {
    flexDirection: 'column',
  },
  lowerGridWide: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 20,
  },
  lowerColumn: {
    flex: 1,
  },
  technicianCard: {
    backgroundColor: themeColors.surface,
    borderColor: themeColors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    marginBottom: 12,
    padding: 14,
  },
  technicianTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: themeColors.tealSoft,
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    marginRight: 12,
    width: 50,
  },
  avatarText: {
    color: themeColors.teal,
    fontSize: 15,
    fontWeight: '800',
  },
  technicianDetails: {
    flex: 1,
  },
  technicianName: {
    color: themeColors.navy,
    fontSize: typography.body,
    fontWeight: '800',
  },
  technicianSpecialty: {
    color: themeColors.textSecondary,
    fontSize: typography.bodySmall,
    marginTop: 3,
  },
  demoBadge: {
    backgroundColor: themeColors.primarySoft,
    borderRadius: radii.pill,
    marginLeft: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  demoBadgeText: {
    color: themeColors.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  technicianMeta: {
    alignItems: 'center',
    borderTopColor: themeColors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 10,
  },
  rating: {
    color: themeColors.navy,
    fontSize: typography.bodySmall,
    fontWeight: '700',
    marginRight: 12,
  },
  location: {
    color: themeColors.textSecondary,
    flexShrink: 1,
    fontSize: typography.caption,
  },
  demoDisclaimer: {
    color: themeColors.textMuted,
    fontSize: typography.caption,
    lineHeight: 18,
  },
  assistantCard: {
    backgroundColor: themeColors.navy,
    borderRadius: radii.xl,
    overflow: 'hidden',
    padding: 22,
  },
  assistantIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 13,
    height: 44,
    justifyContent: 'center',
    marginBottom: 14,
    width: 44,
  },
  assistantSparkle: {
    color: themeColors.white,
    fontSize: 22,
  },
  assistantTitle: {
    color: themeColors.white,
    fontSize: typography.sectionTitle,
    fontWeight: '800',
  },
  assistantDescription: {
    color: themeColors.primaryBorder,
    fontSize: typography.bodySmall,
    lineHeight: 21,
    marginTop: 8,
  },
  assistantButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: themeColors.white,
    borderRadius: radii.md,
    flexDirection: 'row',
    marginTop: 18,
    minHeight: 48,
    paddingHorizontal: 18,
  },
  assistantButtonPressed: {
    opacity: 0.85,
  },
  assistantButtonText: {
    color: themeColors.navy,
    fontSize: typography.bodySmall,
    fontWeight: '800',
  },
  assistantButtonArrow: {
    color: themeColors.navy,
    fontSize: 18,
    marginLeft: 10,
  },
  assistantDisclaimer: {
    color: themeColors.primaryBorder,
    fontSize: typography.caption,
    marginTop: 12,
  },
  navigationWrap: {
    backgroundColor: themeColors.surface,
    borderTopColor: themeColors.border,
    borderTopWidth: 1,
    width: '100%',
  },
  navigation: {
    alignSelf: 'center',
    flexDirection: 'row',
    maxWidth: 1040,
    paddingBottom: 6,
    paddingHorizontal: 12,
    paddingTop: 6,
    width: '100%',
    gap: 6,
  },
  navigationItem: {
    alignItems: 'center',
    borderRadius: radii.md,
    flex: 1,
    justifyContent: 'center',
    minHeight: 54,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  navigationItemSelected: {
    backgroundColor: themeColors.primarySoft,
  },
  navIconWrap: {
    position: 'relative',
  },
  navigationIcon: {
    color: themeColors.textSecondary,
    fontSize: 19,
  },
  navigationIconSelected: {
    color: themeColors.primary,
  },
  navCountBadge: {
    alignItems: 'center',
    backgroundColor: themeColors.primary,
    borderRadius: radii.pill,
    height: 16,
    justifyContent: 'center',
    minWidth: 16,
    paddingHorizontal: 4,
    position: 'absolute',
    right: -12,
    top: -4,
  },
  navCountBadgeText: {
    color: themeColors.white,
    fontSize: 10,
    fontWeight: '800',
  },
  navigationLabel: {
    color: themeColors.textSecondary,
    fontSize: typography.caption,
    fontWeight: '600',
    marginTop: 2,
  },
  navigationLabelSelected: {
    color: themeColors.primary,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.78,
  },
});
