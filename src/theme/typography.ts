// Base font sizes (Telegram for Android uses Roboto at these sizes).
// Every size is multiplied by the user's text scale from Chat Appearance.
export const fontSizes = {
  caption: 12, // timestamps, badges
  small: 13,
  secondary: 15, // previews, subtitles
  body: 16, // list titles, message text
  title: 17, // chat names
  header: 20, // screen headers
  large: 24,
} as const;

export type FontSizeName = keyof typeof fontSizes;

export const TEXT_SCALE_MIN = 0.85;
export const TEXT_SCALE_MAX = 1.3;
export const TEXT_SCALE_STEP = 0.05;
export const TEXT_SCALE_DEFAULT = 1;

/** Keeps a scale inside the allowed range and rounds it to the step size. */
export function clampTextScale(value: number): number {
  const clamped = Math.min(TEXT_SCALE_MAX, Math.max(TEXT_SCALE_MIN, value));
  return Number((Math.round(clamped / TEXT_SCALE_STEP) * TEXT_SCALE_STEP).toFixed(2));
}

export const fontWeights = {
  regular: '400',
  medium: '500',
  bold: '700',
} as const;
