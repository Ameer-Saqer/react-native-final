import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { DarkTheme, DefaultTheme, type Theme as NavigationTheme } from '@react-navigation/native';
import type { AccentName, ThemeMode } from '../types/models';
import { useAppState } from '../store/AppStore';
import { buildPalette, type ColorPalette } from './palettes';
import { fontSizes, fontWeights, type FontSizeName } from './typography';

export interface AppTheme {
  mode: ThemeMode;
  accentName: AccentName;
  textScale: number;
  colors: ColorPalette;
  /** Scaled font size, e.g. theme.font('body') -> 16 × textScale. */
  font: (name: FontSizeName) => number;
  weights: typeof fontWeights;
  spacing: (units: number) => number; // 4-point grid
}

const ThemeContext = createContext<AppTheme | null>(null);

/**
 * Builds the theme from the appearance settings in the store (the single source of truth).
 * Changing theme, accent or text size in the store rebuilds this object, and every
 * component that calls useAppTheme() re-renders with the new values immediately.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { theme: mode, accent, textScale } = useAppState().appearance;

  const value = useMemo<AppTheme>(
    () => ({
      mode,
      accentName: accent,
      textScale,
      colors: buildPalette(mode, accent),
      font: name => Math.round(fontSizes[name] * textScale * 10) / 10,
      weights: fontWeights,
      spacing: units => units * 4,
    }),
    [mode, accent, textScale],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): AppTheme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useAppTheme must be used inside <ThemeProvider>');
  return theme;
}

/** Keeps React Navigation's own colours (screen background, default headers) in sync. */
export function toNavigationTheme(theme: AppTheme): NavigationTheme {
  const base = theme.mode === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.accent,
      background: theme.colors.background,
      card: theme.colors.header,
      text: theme.colors.headerText,
      border: theme.colors.separator,
      notification: theme.colors.unreadBadge,
    },
  };
}
