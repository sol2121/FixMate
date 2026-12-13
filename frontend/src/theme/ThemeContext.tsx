import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'fixmate.themeMode';

const lightColors = {
  background: '#FAF8FF',
  surface: '#FFFFFF',
  text: '#173B57',
  secondaryText: '#64748B',
  border: '#E2E8F0',
  primary: '#2563EB',
  accent: '#007B67',
  input: '#F1F5F9',
  placeholder: '#94A3B8',
} as const;

const darkColors = {
  background: '#0B1220',
  surface: '#111B2E',
  text: '#F1F5F9',
  secondaryText: '#94A3B8',
  border: '#334155',
  primary: '#60A5FA',
  accent: '#5EEAD4',
  input: '#1E293B',
  placeholder: '#94A3B8',
} as const;

type ThemeContextValue = {
  mode: ThemeMode;
  colors: typeof lightColors | typeof darkColors;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const darkStyleColors: Record<string, string> = {
  '#faf8ff': '#0b1220',
  '#f6f4ef': '#0b1220',
  '#ffffff': '#111b2e',
  '#f8fafc': '#172234',
  '#f1f5f9': '#1e293b',
  '#eff6ff': '#172b45',
  '#e2e8f0': '#334155',
  '#e8eafe': '#26304a',
  '#fff1e7': '#39291f',
  '#e8f6f2': '#12382f',
  '#e8f4f1': '#12382f',
  '#e8f7f2': '#12382f',
  '#eaefff': '#28344f',
  '#d8f5eb': '#12382f',
  '#e2e7ff': '#28344f',
  '#dbebfe': '#263d5a',
  '#dbeafe': '#263d5a',
  '#fff7ed': '#422d1b',
  '#fef2f2': '#431e26',
  '#dcfce7': '#123727',
  '#bfeadf': '#176b5b',
  '#d7e3ff': '#28344f',
  '#eef4fa': '#1e293b',
  '#eff4fa': '#1e293b',
  '#f9fafb': '#172234',
  '#f3f4f6': '#1e293b',
  '#e4e0d7': '#334155',
  '#d67843': '#87482a',
};

const darkTextColors: Record<string, string> = {
  '#173b57': '#f1f5f9',
  '#193b4f': '#f1f5f9',
  '#102a43': '#f1f5f9',
  '#0f172a': '#f1f5f9',
  '#1e293b': '#e2e8f0',
  '#334155': '#e2e8f0',
  '#475569': '#cbd5e1',
  '#64748b': '#cbd5e1',
  '#007b67': '#5eead4',
  '#177c73': '#5eead4',
  '#d67843': '#f6b089',
  '#166534': '#86efac',
  '#9a5b13': '#fbbf24',
  '#b42318': '#fca5a5',
  '#006b58': '#5eead4',
  '#08785f': '#5eead4',
  '#2563eb': '#93c5fd',
};

function mapStyleColor(property: string, value: unknown) {
  if (typeof value !== 'string') {
    return value;
  }

  const normalized = value.toLowerCase();
  if (property === 'color') {
    return darkTextColors[normalized] ?? value;
  }
  if (property === 'borderColor' || property.endsWith('BorderColor')) {
    return darkStyleColors[normalized] ?? value;
  }
  if (property === 'backgroundColor') {
    return darkStyleColors[normalized] ?? value;
  }
  return value;
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const [mode, setMode] = useState<ThemeMode>('light');
  const userChangedTheme = useRef(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((storedMode) => {
        if (
          active &&
          !userChangedTheme.current &&
          (storedMode === 'light' || storedMode === 'dark')
        ) {
          setMode(storedMode);
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load the saved theme preference.', error);
      });

    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    userChangedTheme.current = true;
    setMode((currentMode) => {
      const nextMode = currentMode === 'light' ? 'dark' : 'light';
      AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode).catch(
        (error: unknown) => {
          console.error('Unable to save the theme preference.', error);
        },
      );
      return nextMode;
    });
  }, []);

  const value = useMemo(
    () => ({
      mode,
      colors: mode === 'dark' ? darkColors : lightColors,
      toggleTheme,
    }),
    [mode, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }
  return context;
}

export function useThemedStyles<T extends object>(baseStyles: T): T {
  const { mode } = useTheme();

  return useMemo(() => {
    if (mode === 'light') {
      return baseStyles;
    }

    const themedStyles: Record<string, object> = {};
    Object.entries(baseStyles).forEach(([name, style]) => {
      if (typeof style !== 'object' || style === null) {
        return;
      }

      const themedStyle: Record<string, unknown> = { ...style };
      Object.entries(themedStyle).forEach(([property, value]) => {
        themedStyle[property] = mapStyleColor(property, value);
      });
      themedStyles[name] = themedStyle;
    });
    return themedStyles as T;
  }, [baseStyles, mode]);
}
