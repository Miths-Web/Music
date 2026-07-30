import { ThemeTokens, palette } from './tokens';

export const darkTheme: ThemeTokens = {
  background: palette.neutral950,
  surface: '#181818',
  surfaceElevated: '#282828',
  textPrimary: '#FFFFFF',
  textSecondary: '#B3B3B3',
  accent: palette.brand500,
  border: 'rgba(255,255,255,0.08)',
  miniPlayerBg: '#282828',
};

export const lightTheme: ThemeTokens = {
  background: '#FFFFFF',
  surface: '#F5F5F5',
  surfaceElevated: '#FFFFFF',
  textPrimary: '#121212',
  textSecondary: '#5E5E5E',
  accent: palette.brand500,
  border: 'rgba(0,0,0,0.08)',
  miniPlayerBg: '#F0F0F0',
};

export const amoledTheme: ThemeTokens = {
  ...darkTheme,
  background: '#000000',
  surface: '#0A0A0A',
  surfaceElevated: '#121212',
};
