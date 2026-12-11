import { Platform } from 'react-native';

export type WorkspaceRole = 'customer' | 'technician' | 'admin';

export const colors = {
  // Exact Project Design Palette
  primary: '#00253E',
  primaryContainer: '#173B57',
  secondary: '#006B58',
  background: '#FAF8FF',
  surface: '#FFFFFF',
  mainText: '#172B3A',
  secondaryText: '#667784',
  success: '#21845B',
  warning: '#D99525',
  error: '#C74747',
  border: '#E2E8ED',

  // Derived Soft Tints & Neutrals (restrained, high-contrast)
  white: '#FFFFFF',
  bg: '#FAF8FF',
  navy: '#00253E',
  navyLight: '#173B57',
  teal: '#006B58',
  text: '#172B3A',
  textSecondary: '#667784',
  textMuted: '#667784',
  surfaceSubtle: '#F2F5F8',
  borderStrong: '#CBD5E1',

  primarySoft: '#EAF1F6',
  primaryBorder: '#C3D3E0',

  tealSoft: '#E6F4F0',
  tealBorder: '#B3DDD2',

  successSoft: '#E7F5EE',
  successBorder: '#B7E1CD',

  warningSoft: '#FDF5E6',
  warningBorder: '#F3D8A4',

  errorSoft: '#FBEBEB',
  errorBorder: '#ECC0C0',

  // Semantic aliases used by dashboard status indicators
  amberText: '#9B650E',
  greenText: '#21845B',
  redText: '#C74747',
  amberBg: '#FDF5E6',
  greenBg: '#E7F5EE',
  redBg: '#FBEBEB',
  indigo: '#4F46E5',
  indigoSoft: '#EEF2FF',
  greenBorder: '#B7E1CD',
  redBorder: '#ECC0C0',
} as const;

export const fontFamily = Platform.select({
  web: '"Noto Sans", "Noto Sans Ethiopic", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  default: 'NotoSans_400Regular',
});

export const typography = {
  eyebrow: 11,
  caption: 12,
  bodySmall: 13,
  body: 15,
  subtitle: 16,
  cardTitle: 17,
  sectionTitle: 20,
  pageTitle: 28,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: '#00253E',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;

export const DILLA_LOCATIONS = [
  'Dilla Central (Sesa)',
  'Dilla University area',
  'Haro Wolabu Market',
  'Haro Gibe',
  'Chichu',
  'Dilla South',
  'Dilla East',
] as const;

export const MIN_TOUCH_TARGET = 48;

export const roleConfig: Record<
  WorkspaceRole,
  {
    label: string;
    shortLabel: string;
    icon: string;
    accent: string;
    softBg: string;
    border: string;
  }
> = {
  customer: {
    label: 'Customer',
    shortLabel: 'User',
    icon: '🏠',
    accent: colors.primaryContainer,
    softBg: colors.primarySoft,
    border: colors.primaryBorder,
  },
  technician: {
    label: 'Technician',
    shortLabel: 'Tech',
    icon: '🔧',
    accent: colors.secondary,
    softBg: colors.tealSoft,
    border: colors.tealBorder,
  },
  admin: {
    label: 'Admin',
    shortLabel: 'Admin',
    icon: '🛡️',
    accent: colors.primary,
    softBg: colors.primarySoft,
    border: colors.primaryBorder,
  },
};

export function getStatusStyle(status: string): {
  bg: string;
  text: string;
  border: string;
  icon: string;
} {
  const normalized = status.toLowerCase();
  if (
    normalized === 'approved' ||
    normalized === 'completed' ||
    normalized === 'active' ||
    normalized === 'resolved' ||
    normalized === 'available today' ||
    normalized === 'simulated success' ||
    normalized.includes('verified')
  ) {
    return {
      bg: colors.successSoft,
      text: colors.success,
      border: colors.successBorder,
      icon: '✓',
    };
  }
  if (normalized === 'accepted' || normalized === 'in progress') {
    return {
      bg: colors.tealSoft,
      text: colors.secondary,
      border: colors.tealBorder,
      icon: normalized === 'accepted' ? '👍' : '⚙',
    };
  }
  if (
    normalized === 'pending' ||
    normalized === 'under review' ||
    normalized === 'busy today' ||
    normalized === 'not processed' ||
    normalized.includes('pending')
  ) {
    return {
      bg: colors.warningSoft,
      text: '#9B650E',
      border: colors.warningBorder,
      icon: '⏳',
    };
  }
  if (
    normalized === 'rejected' ||
    normalized === 'cancelled' ||
    normalized === 'inactive' ||
    normalized === 'failed' ||
    normalized === 'currently unavailable' ||
    normalized.includes('rejected') ||
    normalized.includes('cancellation')
  ) {
    return {
      bg: colors.errorSoft,
      text: colors.error,
      border: colors.errorBorder,
      icon: '✕',
    };
  }
  return {
    bg: colors.surfaceSubtle,
    text: colors.secondaryText,
    border: colors.border,
    icon: '•',
  };
}
