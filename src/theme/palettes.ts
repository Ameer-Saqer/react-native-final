import type { AccentName, ThemeMode } from '../types/models';
import { ensureBackgroundContrast, ensureTextContrast } from './contrast';

// Colour values modelled on Telegram for Android (default "Day" and "Night" themes).
// Components never use these directly: they read `theme.colors` from useAppTheme().

export interface ColorPalette {
  // Surfaces
  background: string; // main screen background (lists)
  surface: string; // cards, rows, menus
  groupedBackground: string; // background behind settings sections
  chatBackground: string; // behind message bubbles
  header: string; // top app bar
  headerText: string;
  headerSubtext: string;
  // Text
  text: string;
  textSecondary: string;
  textOnAccent: string;
  link: string;
  danger: string;
  // Lines and controls
  separator: string;
  inputBackground: string;
  icon: string;
  overlay: string; // dimmed background behind menus and dialogs
  shadow: string; // colour of raised elements' shadows (floating button)
  rippleOnAccent: string; // touch ripple drawn on top of accent-coloured buttons
  // Accent-driven
  accent: string; // FAB, switches, selection rings, icons (controls: at least 3:1)
  accentText: string; // accent-coloured text: links, section titles, "online" (at least 4.5:1)
  accentStrong: string; // filled buttons and badges that carry white text (at least 4.5:1)
  unreadBadge: string;
  mutedBadge: string;
  online: string;
  // Message bubbles
  bubbleIn: string;
  bubbleInText: string;
  bubbleInMeta: string; // time text in incoming bubbles
  bubbleOut: string;
  bubbleOutText: string;
  bubbleOutMeta: string;
  readTicks: string;
  serviceBubble: string; // centred pills: date separators and service messages
  serviceText: string;
  // Initials avatars (fixed set, like Telegram's coloured placeholders)
  avatarColors: readonly string[];
}

// Phase 7: accents were tuned so every combination reaches at least 3:1 contrast
// (white on the accent, the accent on its background, time/ticks on outgoing bubbles);
// checked by tests/store.test.ts. Telegram's default light blue is unchanged.
interface AccentSpec {
  label: string;
  primary: string; // accent on light theme
  primaryDark: string; // accent on dark theme
  headerLight: string;
  bubbleOutLight: string;
  bubbleOutDark: string;
  readTicksLight: string;
}

export const accents: Record<AccentName, AccentSpec> = {
  blue: {
    label: 'Blue',
    primary: '#3390EC',
    primaryDark: '#5288C1', // Telegram Night accent; white icons on it stay readable
    headerLight: '#517DA2',
    bubbleOutLight: '#EFFEDD',
    bubbleOutDark: '#2B5278',
    readTicksLight: '#3E9A3D',
  },
  green: {
    label: 'Green',
    primary: '#3FA84A',
    primaryDark: '#3F9452',
    headerLight: '#4A8F55',
    bubbleOutLight: '#DDF5D3',
    bubbleOutDark: '#2D5A3B',
    readTicksLight: '#2F8F3A',
  },
  orange: {
    label: 'Orange',
    primary: '#D2691E',
    primaryDark: '#C8722A',
    headerLight: '#C9762F',
    bubbleOutLight: '#FDEBD3',
    bubbleOutDark: '#6A4524',
    readTicksLight: '#B06622',
  },
  violet: {
    label: 'Violet',
    primary: '#8A63D2',
    primaryDark: '#8D6FD8',
    headerLight: '#7559B0',
    bubbleOutLight: '#ECE4FB',
    bubbleOutDark: '#47397A',
    readTicksLight: '#7559B0',
  },
  pink: {
    label: 'Pink',
    primary: '#DB5285',
    primaryDark: '#D05B8C',
    headerLight: '#BE4C77',
    bubbleOutLight: '#FCE2EB',
    bubbleOutDark: '#6B2F4A',
    readTicksLight: '#BE4C77',
  },
};

export const ACCENT_NAMES = Object.keys(accents) as AccentName[];

/** "Blue", "Green"… for Settings and Chat Appearance. */
export const ACCENT_LABELS = Object.fromEntries(ACCENT_NAMES.map(n => [n, accents[n].label])) as Record<AccentName, string>;

const AVATAR_COLORS = ['#E17076', '#FAA774', '#A695E7', '#7BC862', '#6EC9CB', '#65AADD', '#EE7AAE'] as const;

// Contrast targets (WCAG): normal text 4.5:1, icons and controls 3:1.
const TEXT_MIN = 4.5;

export function buildPalette(mode: ThemeMode, accentName: AccentName): ColorPalette {
  return withReadableText(basePalette(mode, accentName), mode);
}

/**
 * Phase 8A contrast pass. Starts from the Telegram-like colours and adjusts only text colours
 * (and backgrounds that carry text) that fall below 4.5:1, by the smallest step that fixes them.
 * Colours that already pass are not changed.
 */
function withReadableText(p: Omit<ColorPalette, 'accentText' | 'accentStrong'>, mode: ThemeMode): ColorPalette {
  const away = mode === 'dark' ? '#FFFFFF' : '#000000'; // direction that increases contrast for text
  const pageBgs = [p.background, p.surface, p.groupedBackground];
  const header = ensureBackgroundContrast(p.header, p.headerText, TEXT_MIN, '#000000');
  const accentText = ensureTextContrast(p.accent, pageBgs, TEXT_MIN, away);
  const accentStrong = ensureBackgroundContrast(p.accent, p.textOnAccent, TEXT_MIN, '#000000');
  return {
    ...p,
    header,
    headerSubtext: ensureTextContrast(p.headerSubtext, [header], TEXT_MIN, '#FFFFFF'),
    textSecondary: ensureTextContrast(p.textSecondary, [...pageBgs, p.inputBackground], TEXT_MIN, away),
    link: accentText,
    danger: ensureTextContrast(p.danger, pageBgs, TEXT_MIN, away),
    accentText,
    accentStrong,
    unreadBadge: accentStrong,
    mutedBadge: ensureBackgroundContrast(p.mutedBadge, p.textOnAccent, TEXT_MIN, '#000000'),
    bubbleInMeta: ensureTextContrast(p.bubbleInMeta, [p.bubbleIn], TEXT_MIN, away),
    bubbleOutMeta: ensureTextContrast(p.bubbleOutMeta, [p.bubbleOut], TEXT_MIN, away),
    serviceBubble: mode === 'dark' ? p.serviceBubble : ensureBackgroundContrast('#7B95AA', p.serviceText, TEXT_MIN, '#000000'),
  };
}

function basePalette(mode: ThemeMode, accentName: AccentName): Omit<ColorPalette, 'accentText' | 'accentStrong'> {
  const a = accents[accentName];

  if (mode === 'dark') {
    return {
      background: '#1D2733',
      surface: '#1D2733',
      groupedBackground: '#151E27',
      chatBackground: '#0E1621',
      header: '#242F3D',
      headerText: '#FFFFFF',
      headerSubtext: '#8A9BAC',
      text: '#FFFFFF',
      textSecondary: '#7E8B98',
      textOnAccent: '#FFFFFF',
      link: a.primaryDark,
      danger: '#EF5B5B',
      separator: '#10171F',
      inputBackground: '#242F3D',
      icon: '#7E8B98',
      overlay: 'rgba(0,0,0,0.55)',
      shadow: '#000000',
      rippleOnAccent: 'rgba(255,255,255,0.22)',
      accent: a.primaryDark,
      unreadBadge: a.primaryDark,
      mutedBadge: '#4D5A68',
      online: a.primaryDark,
      bubbleIn: '#182533',
      bubbleInText: '#FFFFFF',
      bubbleInMeta: '#6D7F8F',
      bubbleOut: a.bubbleOutDark,
      bubbleOutText: '#FFFFFF',
      bubbleOutMeta: '#9DB5CB',
      readTicks: '#9DD5FF',
      serviceBubble: 'rgba(0,0,0,0.35)',
      serviceText: '#FFFFFF',
      avatarColors: AVATAR_COLORS,
    };
  }

  return {
    background: '#FFFFFF',
    surface: '#FFFFFF',
    groupedBackground: '#F0F0F0',
    chatBackground: '#D9E4EC',
    header: a.headerLight,
    headerText: '#FFFFFF',
    headerSubtext: '#D7E6F2',
    text: '#222222',
    textSecondary: '#8A8A8A',
    textOnAccent: '#FFFFFF',
    link: a.primary,
    danger: '#E53935',
    separator: '#E7E7E7',
    inputBackground: '#F2F2F2',
    icon: '#8A8A8A',
    overlay: 'rgba(0,0,0,0.4)',
    shadow: '#000000',
    rippleOnAccent: 'rgba(255,255,255,0.28)',
    accent: a.primary,
    unreadBadge: a.primary,
    mutedBadge: '#B6BEC6',
    online: a.primary,
    bubbleIn: '#FFFFFF',
    bubbleInText: '#000000',
    bubbleInMeta: '#A1AAB3',
    bubbleOut: a.bubbleOutLight,
    bubbleOutText: '#000000',
    bubbleOutMeta: a.readTicksLight,
    readTicks: a.readTicksLight,
    serviceBubble: 'rgba(56,81,104,0.45)',
    serviceText: '#FFFFFF',
    avatarColors: AVATAR_COLORS,
  };
}
