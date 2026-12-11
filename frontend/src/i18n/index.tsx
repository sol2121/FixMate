import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type AppLanguage = 'en' | 'am';

const copy = {
  brand: { en: 'Fix-Mate', am: 'ፊክስ-ሜት' },
  city: { en: 'Dilla, Ethiopia', am: 'ዲላ፣ ኢትዮጵያ' },
  heroTitle: {
    en: 'Fix Your Home, the Smarter Way',
    am: 'ቤትዎን በብልህ መንገድ ይጠግኑ',
  },
  heroSupport: {
    en: 'Get trusted repair guidance and connect with local technicians.',
    am: 'የታመነ የጥገና መመሪያ ያግኙ እና ከአካባቢ ቴክኒሻኖች ጋር ይገናኙ።',
  },
  highlightGuides: {
    en: 'Step-by-step repair guides',
    am: 'ደረጃ በደረጃ የጥገና መመሪያዎች',
  },
  highlightTechs: {
    en: 'Verified technician profiles',
    am: 'የተረጋገጡ የቴክኒሻን መገለጫዎች',
  },
  highlightPricing: {
    en: 'Transparent service pricing',
    am: 'ግልጽ የአገልግሎት ዋጋ',
  },
  login: { en: 'Login', am: 'ግባ' },
  createAccount: { en: 'Create Account', am: 'መለያ ፍጠር' },
  sampleNotice: {
    en: 'Sample workspace on this device. Django API, Chapa, maps, and SMS are planned and not connected.',
    am: 'ይህ በመሣሪያ ላይ የሚቆይ ናሙና ነው። Django API፣ ቻፓ፣ ካርታ እና SMS ገና አልተገናኙም።',
  },
  navHome: { en: 'Home', am: 'መነሻ' },
  navGuides: { en: 'Repair Guides', am: 'የጥገና መመሪያ' },
  navFind: { en: 'Find Technicians', am: 'ቴክኒሻን ፈልግ' },
  navRequests: { en: 'My Requests', am: 'ጥያቄዎቼ' },
  navMessages: { en: 'Messages', am: 'መልዕክቶች' },
  navProfile: { en: 'Profile', am: 'መገለጫ' },
  navDashboard: { en: 'Dashboard', am: 'ዳሽቦርድ' },
  navServiceRequests: { en: 'Service Requests', am: 'የአገልግሎት ጥያቄዎች' },
  navMyServices: { en: 'My Services', am: 'አገልግሎቶቼ' },
  navAvailability: { en: 'Availability', am: 'መገኘት' },
  navEarnings: { en: 'Earnings', am: 'ገቢ' },
  navCustomers: { en: 'Customers', am: 'ደንበኞች' },
  navTechnicians: { en: 'Technicians', am: 'ቴክኒሻኖች' },
  navPayments: { en: 'Payments', am: 'ክፍያዎች' },
  navComplaints: { en: 'Complaints', am: 'ቅሬታዎች' },
  navReports: { en: 'Reports', am: 'ሪፖርቶች' },
  navSettings: { en: 'Settings', am: 'ቅንብሮች' },
  searchPlaceholder: {
    en: 'What needs to be repaired?',
    am: 'ምን መጠገን አለበት?',
  },
  greeting: { en: 'Good to see you', am: 'እንኳን ደህና መጡ' },
  loading: { en: 'Loading your information...', am: 'መረጃዎ በመጫን ላይ ነው...' },
  networkError: {
    en: "We couldn't connect. Please check your connection and try again.",
    am: 'መገናኘት አልተቻለም። ግንኙነትዎን ይመልከቱና እንደገና ይሞክሩ።',
  },
  noTechnicians: {
    en: 'No technicians match your search. Try another specialty or location.',
    am: 'ከፍለጋዎ ጋር የሚስማማ ቴክኒሻን አልተገኘም። ሌላ ሙያ ወይም ቦታ ይሞክሩ።',
  },
  noRequests: {
    en: "You don't have any service requests yet.",
    am: 'እስካሁን የአገልግሎት ጥያቄ የለዎትም።',
  },
  noGuides: {
    en: 'No approved guides are available for this topic yet.',
    am: 'ለዚህ ርዕስ ገና የጸደቀ መመሪያ የለም።',
  },
  back: { en: 'Back', am: 'ተመለስ' },
  cancel: { en: 'Cancel', am: 'ሰርዝ' },
  close: { en: 'Close', am: 'ዝጋ' },
  edit: { en: 'Edit', am: 'አርትዕ' },
  search: { en: 'Search', am: 'ፈልግ' },
  exploreGuide: { en: 'Explore Guide', am: 'መመሪያን ተመልከት' },
  findTechnician: { en: 'Find a Technician', am: 'ቴክኒሻን ፈልግ' },
  requestService: { en: 'Request Service', am: 'አገልግሎት ጠይቅ' },
  viewProfile: { en: 'View Profile', am: 'መገለጫ ተመልከት' },
  payment: { en: 'Payment', am: 'ክፍያ' },
} as const;

type CopyKey = keyof typeof copy;

type I18nContextValue = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  t: (key: CopyKey) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<AppLanguage>('en');
  const t = useCallback(
    (key: CopyKey) => copy[key][language],
    [language],
  );
  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, t],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
}
