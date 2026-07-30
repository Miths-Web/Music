import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkTheme, lightTheme, amoledTheme } from './themes';
import { ThemeTokens } from './tokens';

export type ThemeMode = 'light' | 'dark' | 'amoled' | 'system';
const STORAGE_KEY = '@theme_mode';

const ThemeContext = createContext<{
  theme: ThemeTokens;
  mode: ThemeMode;
  isDark: boolean;
  setMode: (m: ThemeMode) => void;
}>({
  theme: darkTheme,
  mode: 'system',
  isDark: true,
  setMode: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) setModeState(saved as ThemeMode);
      setHydrated(true);
    });
  }, []);

  const setMode = (m: ThemeMode) => {
    setModeState(m);
    AsyncStorage.setItem(STORAGE_KEY, m);
  };

  const isDark = mode === 'system' ? systemScheme === 'dark' : (mode === 'dark' || mode === 'amoled');

  const theme = useMemo(() => {
    if (mode === 'amoled') return amoledTheme;
    return isDark ? darkTheme : lightTheme;
  }, [isDark, mode]);

  if (!hydrated) return null;

  return (
    <ThemeContext.Provider value={{ theme, mode, isDark, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
