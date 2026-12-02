import { useEffect, useState } from 'react';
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
} from 'react-native';
import AIAssistantScreen from './src/screens/AIAssistantScreen';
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
import { demoTechnicians } from './src/data/demoTechnicians';
import { demoNotifications } from './src/data/demoNotifications';
import {
  demoServiceRequests,
  type DemoServiceRequestStatus,
} from './src/data/demoServiceRequests';

type Tab = 'Home' | 'Requests' | 'AI Assistant' | 'Profile';
type AppScreen =
  | 'welcome'
  | 'home'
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

const categories = [
  { name: 'Electrical', icon: '⚡' },
  { name: 'Plumbing', icon: '🚰' },
  { name: 'Electronics', icon: '📱' },
  { name: 'Appliances', icon: '🧺' },
  { name: 'Computers', icon: '💻' },
  { name: 'Furniture', icon: '🪑' },
];

const homeCategoryToBrowseCategory: Record<string, string> = {
  Electrical: 'Electrical',
  Plumbing: 'Plumbing',
  Electronics: 'Electronics',
  Appliances: 'Home Appliances',
  Computers: 'Computer & IT',
  Furniture: 'Furniture',
};

const navigationItems: { label: Tab; icon: string }[] = [
  { label: 'Home', icon: '⌂' },
  { label: 'Requests', icon: '▤' },
  { label: 'AI Assistant', icon: '✦' },
  { label: 'Profile', icon: '◉' },
];

export default function App() {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<Tab>('Home');
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('welcome');
  const [loginReturnScreen, setLoginReturnScreen] =
    useState<'welcome' | 'home'>('welcome');
  const [initialCategory, setInitialCategory] = useState<string | null>(null);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [selectedTechnicianId, setSelectedTechnicianId] = useState<
    string | null
  >(null);
  const [selectedDemoRequestId, setSelectedDemoRequestId] = useState<
    string | null
  >(null);
  const [requestTrackingReturnScreen, setRequestTrackingReturnScreen] =
    useState<'myRequests' | 'notifications'>('myRequests');
  const [notificationsReturnScreen, setNotificationsReturnScreen] = useState<
    'home' | 'userProfile'
  >('home');
  const [notifications, setNotifications] = useState(demoNotifications);
  const [technicianDemoRequests, setTechnicianDemoRequests] =
    useState(demoServiceRequests);
  const [serviceRequestReturnScreen, setServiceRequestReturnScreen] = useState<
    'home' | 'technicianProfile'
  >('home');
  const [myRequestsReturnScreen, setMyRequestsReturnScreen] = useState<
    'home' | 'userProfile'
  >('home');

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
        if (currentScreen === 'register') {
          setCurrentScreen('login');
        } else if (currentScreen === 'login') {
          if (loginReturnScreen === 'home') {
            returnHome();
          } else {
            setCurrentScreen('welcome');
          }
        } else if (currentScreen === 'guide') {
          setCurrentScreen('categories');
        } else if (currentScreen === 'assistant') {
          setCurrentScreen('home');
          setSelectedTab('Home');
        } else if (currentScreen === 'technicians') {
          returnHome();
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
    loginReturnScreen,
    myRequestsReturnScreen,
    notificationsReturnScreen,
    requestTrackingReturnScreen,
  ]);

  const returnHome = () => {
    setCurrentScreen('home');
    setSelectedTab('Home');
  };

  const returnFromMyRequests = () => {
    if (myRequestsReturnScreen === 'userProfile') {
      setCurrentScreen('userProfile');
      setSelectedTab('Profile');
      return;
    }

    returnHome();
  };

  const openLogin = (returnScreen: 'welcome' | 'home') => {
    setLoginReturnScreen(returnScreen);
    setCurrentScreen('login');
  };

  const openCategories = (categoryName: string | null = null) => {
    setInitialCategory(categoryName);
    setCurrentScreen('categories');
  };

  const openGuide = (guideId: string) => {
    setSelectedGuideId(guideId);
    setCurrentScreen('guide');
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

  const openMyRequests = (
    returnScreen: 'home' | 'userProfile' = 'home',
  ) => {
    setSelectedTab('Requests');
    setMyRequestsReturnScreen(returnScreen);
    setCurrentScreen('myRequests');
  };

  const openRequestTracking = (
    requestId: string,
    returnScreen: 'myRequests' | 'notifications' = 'myRequests',
  ) => {
    setSelectedDemoRequestId(requestId);
    setRequestTrackingReturnScreen(returnScreen);
    setCurrentScreen('requestTracking');
  };

  const openPayment = () => {
    setCurrentScreen('payment');
  };

  const updateTechnicianDemoRequest = (
    requestId: string,
    status: DemoServiceRequestStatus,
    technicianId: string | null,
  ) => {
    setTechnicianDemoRequests((currentRequests) =>
      currentRequests.map((request) =>
        request.id === requestId
          ? { ...request, status, technicianId }
          : request,
      ),
    );
  };

  const openNotifications = (
    returnScreen: 'home' | 'userProfile' = 'home',
  ) => {
    setNotificationsReturnScreen(returnScreen);
    setCurrentScreen('notifications');
  };

  const returnFromNotifications = () => {
    if (notificationsReturnScreen === 'userProfile') {
      setCurrentScreen('userProfile');
      setSelectedTab('Profile');
      return;
    }

    returnHome();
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

  const showLoginDemoMessage = () => {
    const message =
      'This is a frontend demo. Login is not connected, and you have not been authenticated.';

    if (Platform.OS === 'web') {
      window.alert(`Login demo\n\n${message}`);
      return;
    }

    Alert.alert('Login demo', message);
  };

  const showRegistrationDemoMessage = () => {
    const message =
      'This is a frontend demo. Registration is not connected, and your details were not sent or saved.';

    if (Platform.OS === 'web') {
      window.alert(`Registration demo\n\n${message}`);
      return;
    }

    Alert.alert('Registration demo', message);
  };

  if (currentScreen === 'welcome') {
    return (
      <WelcomeScreen
        onLogin={() => openLogin('welcome')}
        onRegister={() => setCurrentScreen('register')}
      />
    );
  }

  if (currentScreen === 'login') {
    return (
      <LoginScreen
        onLogin={showLoginDemoMessage}
        onRegister={() => setCurrentScreen('register')}
        onBack={() => {
          if (loginReturnScreen === 'home') {
            returnHome();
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
        onLogin={() => setCurrentScreen('login')}
        onRegister={showRegistrationDemoMessage}
        onBack={() => setCurrentScreen('login')}
      />
    );
  }

  if (currentScreen === 'categories') {
    return (
      <RepairCategoriesScreen
        initialSelectedCategory={initialCategory}
        onBack={returnHome}
        onSelectGuide={openGuide}
      />
    );
  }

  if (currentScreen === 'guide') {
    return (
      <RepairGuideDetailsScreen
        guideId={selectedGuideId ?? ''}
        onBack={() => setCurrentScreen('categories')}
      />
    );
  }

  if (currentScreen === 'assistant') {
    return <AIAssistantScreen onBack={returnHome} />;
  }

  if (currentScreen === 'technicians') {
    return (
      <TechnicianListingScreen
        onBack={returnHome}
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
        requests={technicianDemoRequests}
        onBack={returnHome}
        onUpdateRequest={updateTechnicianDemoRequest}
      />
    );
  }

  if (currentScreen === 'adminDashboard') {
    return (
      <AdminDashboardScreen
        requests={technicianDemoRequests}
        onBack={returnHome}
        onUpdateRequest={updateTechnicianDemoRequest}
      />
    );
  }

  if (currentScreen === 'technicianProfile') {
    return (
      <TechnicianProfileScreen
        technicianId={selectedTechnicianId}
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
        selectedTechnicianId={selectedTechnicianId}
        onBack={() => setCurrentScreen(serviceRequestReturnScreen)}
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
        onBack={returnFromMyRequests}
        onSelectRequest={openRequestTracking}
        backLabel={
          myRequestsReturnScreen === 'userProfile'
            ? '← Profile'
            : '← Home'
        }
      />
    );
  }

  if (currentScreen === 'requestTracking') {
    return (
      <RequestTrackingScreen
        requestId={selectedDemoRequestId}
        onBack={() => setCurrentScreen(requestTrackingReturnScreen)}
        onOpenPayment={openPayment}
      />
    );
  }

  if (currentScreen === 'payment') {
    return (
      <PaymentScreen
        requestId={selectedDemoRequestId}
        onBack={() => setCurrentScreen('requestTracking')}
      />
    );
  }

  if (currentScreen === 'notifications') {
    return (
      <NotificationsScreen
        notifications={notifications}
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
                  <Text style={styles.logoIcon}>🔧</Text>
                </View>
                <Text style={styles.brandName}>FixMate</Text>
              </View>
              <Pressable
                accessibilityLabel="Notifications"
                accessibilityRole="button"
                onPress={() => openNotifications('home')}
                style={({ pressed }) => [
                  styles.notificationButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.notificationIcon}>🔔</Text>
                <View style={styles.notificationDot} />
              </Pressable>
            </View>

            <Text style={styles.welcome}>
              Find the right solution for your repair.
            </Text>
            <Text style={styles.intro}>
              Guidance and local help for the things you rely on.
            </Text>

            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                accessibilityLabel="Search repairs"
                onChangeText={setSearchText}
                placeholder="What needs to be repaired?"
                placeholderTextColor={colors.secondaryText}
                returnKeyType="search"
                style={styles.searchInput}
                value={searchText}
              />
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => openServiceRequest('home')}
              style={({ pressed }) => [
                styles.requestShortcut,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.requestShortcutIcon}>
                <Text style={styles.requestShortcutIconText}>＋</Text>
              </View>
              <View style={styles.requestShortcutCopy}>
                <Text style={styles.requestShortcutTitle}>
                  Start a service request
                </Text>
                <Text style={styles.requestShortcutDescription}>
                  Share a few details to preview a request
                </Text>
              </View>
              <Text style={styles.requestShortcutArrow}>→</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => openMyRequests()}
              style={({ pressed }) => [
                styles.myRequestsShortcut,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.myRequestsShortcutText}>
                View my service requests
              </Text>
              <Text style={styles.myRequestsShortcutArrow}>→</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => setCurrentScreen('technicianDashboard')}
              style={({ pressed }) => [
                styles.technicianDashboardShortcut,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.technicianDashboardShortcutCopy}>
                <Text style={styles.technicianDashboardShortcutTitle}>
                  Technician demo dashboard
                </Text>
                <Text style={styles.technicianDashboardShortcutDescription}>
                  Explore the separate technician experience
                </Text>
              </View>
              <Text style={styles.technicianDashboardShortcutArrow}>→</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => setCurrentScreen('adminDashboard')}
              style={({ pressed }) => [
                styles.technicianDashboardShortcut,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.technicianDashboardShortcutCopy}>
                <Text style={styles.technicianDashboardShortcutTitle}>
                  Admin demo dashboard
                </Text>
                <Text style={styles.technicianDashboardShortcutDescription}>
                  Explore separate platform management tools
                </Text>
              </View>
              <Text style={styles.technicianDashboardShortcutArrow}>→</Text>
            </Pressable>

            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Repair categories</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openCategories()}
                  style={({ pressed }) => pressed && styles.pressed}
                >
                  <Text style={styles.sectionHint}>Browse all →</Text>
                </Pressable>
              </View>
              <View style={styles.categoryGrid}>
                {categories.map((category) => {
                  const isSelected = selectedCategory === category.name;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      key={category.name}
                      onPress={() => {
                        setSelectedCategory(category.name);
                        openCategories(
                          homeCategoryToBrowseCategory[category.name] ??
                            category.name,
                        );
                      }}
                      style={({ pressed }) => [
                        styles.categoryCard,
                        isSelected && styles.categoryCardSelected,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.categoryIcon}>{category.icon}</Text>
                      <Text
                        style={[
                          styles.categoryName,
                          isSelected && styles.categoryNameSelected,
                        ]}
                      >
                        {category.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Recommended Technicians</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setCurrentScreen('technicians')}
                  style={({ pressed }) => pressed && styles.pressed}
                >
                  <Text style={styles.sectionHint}>View all →</Text>
                </Pressable>
              </View>
              {demoTechnicians.slice(0, 2).map((technician) => (
                <View key={technician.id} style={styles.technicianCard}>
                  <View style={styles.technicianTopRow}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{technician.initials}</Text>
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
                    <Text style={styles.rating}>★ {technician.rating}</Text>
                    <Text style={styles.location}>{technician.location}</Text>
                  </View>
                </View>
              ))}
              <Text style={styles.demoDisclaimer}>
                Fictional demo profiles only. These technicians are not real or
                verified.
              </Text>
            </View>

            <View style={styles.assistantCard}>
              <View style={styles.assistantIcon}>
                <Text style={styles.assistantSparkle}>✦</Text>
              </View>
              <Text style={styles.assistantTitle}>
                FixMate AI Repair Assistant
              </Text>
              <Text style={styles.assistantDescription}>
                Get help exploring possible next steps for a repair.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={openAIAssistant}
                style={({ pressed }) => [
                  styles.assistantButton,
                  pressed && styles.assistantButtonPressed,
                ]}
              >
                <Text style={styles.assistantButtonText}>Ask FixMate AI</Text>
                <Text style={styles.assistantButtonArrow}>→</Text>
              </Pressable>
              <Text style={styles.assistantDisclaimer}>
                Preview only · AI functionality is not connected
              </Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.navigation}>
          {navigationItems.map((item) => {
            const isSelected = selectedTab === item.label;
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
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.navigationIcon,
                    isSelected && styles.navigationIconSelected,
                  ]}
                >
                  {item.icon}
                </Text>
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
    </SafeAreaView>
  );
}

const colors = {
  navy: '#102A43',
  primary: '#2563EB',
  lightBlue: '#EFF6FF',
  white: '#FFFFFF',
  secondaryText: '#64748B',
  mutedText: '#94A3B8',
  softGrey: '#F8FAFC',
  border: '#E2E8F0',
  paleBlue: '#DBEAFE',
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  content: {
    alignSelf: 'center',
    maxWidth: 680,
    paddingHorizontal: 20,
    paddingTop: 16,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  brand: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  logo: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 13,
    height: 42,
    justifyContent: 'center',
    marginRight: 10,
    width: 42,
  },
  logoIcon: {
    fontSize: 21,
  },
  brandName: {
    color: colors.navy,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  notificationButton: {
    alignItems: 'center',
    backgroundColor: colors.softGrey,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  notificationIcon: {
    fontSize: 25,
    lineHeight: 29,
  },
  notificationDot: {
    backgroundColor: colors.primary,
    borderColor: colors.white,
    borderRadius: 5,
    borderWidth: 1.5,
    height: 9,
    position: 'absolute',
    right: 9,
    top: 8,
    width: 9,
  },
  welcome: {
    color: colors.navy,
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 36,
    maxWidth: 420,
  },
  intro: {
    color: colors.secondaryText,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.softGrey,
    borderColor: colors.border,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    height: 54,
    marginTop: 22,
    paddingHorizontal: 15,
  },
  searchIcon: {
    color: colors.primary,
    fontSize: 29,
    lineHeight: 33,
    marginRight: 10,
  },
  searchInput: {
    color: colors.navy,
    flex: 1,
    fontSize: 15,
    height: '100%',
    paddingVertical: 0,
  },
  requestShortcut: {
    alignItems: 'center',
    backgroundColor: colors.lightBlue,
    borderColor: colors.border,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 14,
    minHeight: 68,
    paddingHorizontal: 13,
  },
  requestShortcutIcon: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    marginRight: 11,
    width: 40,
  },
  requestShortcutIconText: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '600',
  },
  requestShortcutCopy: {
    flex: 1,
  },
  requestShortcutTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  requestShortcutDescription: {
    color: colors.secondaryText,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  requestShortcutArrow: {
    color: colors.primary,
    fontSize: 20,
    marginLeft: 8,
  },
  myRequestsShortcut: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    marginTop: 10,
    minHeight: 40,
    paddingHorizontal: 4,
  },
  myRequestsShortcutText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  myRequestsShortcutArrow: {
    color: colors.primary,
    fontSize: 18,
    marginLeft: 7,
  },
  technicianDashboardShortcut: {
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: colors.softGrey,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 7,
    minHeight: 55,
    paddingHorizontal: 13,
  },
  technicianDashboardShortcutCopy: {
    flex: 1,
  },
  technicianDashboardShortcutTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  technicianDashboardShortcutDescription: {
    color: colors.secondaryText,
    fontSize: 10,
    marginTop: 3,
  },
  technicianDashboardShortcutArrow: {
    color: colors.primary,
    fontSize: 19,
    fontWeight: '700',
    marginLeft: 10,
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
    color: colors.navy,
    flexShrink: 1,
    fontSize: 18,
    fontWeight: '700',
  },
  sectionHint: {
    color: colors.secondaryText,
    fontSize: 12,
    marginLeft: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 11,
    minHeight: 68,
    paddingHorizontal: 13,
    width: '48.5%',
  },
  categoryCardSelected: {
    backgroundColor: colors.lightBlue,
    borderColor: colors.primary,
  },
  categoryIcon: {
    fontSize: 23,
    marginRight: 9,
  },
  categoryName: {
    color: colors.navy,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  categoryNameSelected: {
    color: colors.primary,
  },
  technicianCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 11,
    padding: 14,
  },
  technicianTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.lightBlue,
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    marginRight: 12,
    width: 50,
  },
  avatarText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  technicianDetails: {
    flex: 1,
  },
  technicianName: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '700',
  },
  technicianSpecialty: {
    color: colors.secondaryText,
    fontSize: 13,
    marginTop: 4,
  },
  demoBadge: {
    backgroundColor: colors.lightBlue,
    borderRadius: 7,
    marginLeft: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  demoBadgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  technicianMeta: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 10,
  },
  rating: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '700',
    marginRight: 12,
  },
  location: {
    color: colors.secondaryText,
    flexShrink: 1,
    fontSize: 12,
  },
  demoDisclaimer: {
    color: colors.secondaryText,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 1,
  },
  assistantCard: {
    backgroundColor: colors.navy,
    borderRadius: 20,
    marginTop: 28,
    overflow: 'hidden',
    padding: 20,
  },
  assistantIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 13,
    height: 42,
    justifyContent: 'center',
    marginBottom: 14,
    width: 42,
  },
  assistantSparkle: {
    color: colors.white,
    fontSize: 24,
  },
  assistantTitle: {
    color: colors.white,
    fontSize: 19,
    fontWeight: '700',
  },
  assistantDescription: {
    color: colors.paleBlue,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
    maxWidth: 420,
  },
  assistantButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: 12,
    flexDirection: 'row',
    marginTop: 17,
    minHeight: 46,
    paddingHorizontal: 15,
  },
  assistantButtonPressed: {
    opacity: 0.8,
  },
  assistantButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  assistantButtonArrow: {
    color: colors.primary,
    fontSize: 18,
    marginLeft: 10,
  },
  assistantDisclaimer: {
    color: colors.paleBlue,
    fontSize: 11,
    marginTop: 12,
  },
  navigation: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    maxWidth: 680,
    paddingBottom: 6,
    paddingHorizontal: 8,
    paddingTop: 8,
    width: '100%',
  },
  navigationItem: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: 54,
    paddingHorizontal: 2,
  },
  navigationIcon: {
    color: colors.secondaryText,
    fontSize: 21,
    height: 25,
  },
  navigationIconSelected: {
    color: colors.primary,
  },
  navigationLabel: {
    color: colors.secondaryText,
    fontSize: 10,
    marginTop: 2,
  },
  navigationLabelSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
});
