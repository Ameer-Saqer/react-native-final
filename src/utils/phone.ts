// Pure helpers for the simulated sign-in (no SMS, no server).

/** The fixed demo verification code. Any other code is rejected. */
export const DEMO_VERIFICATION_CODE = '12345';
export const VERIFICATION_CODE_LENGTH = DEMO_VERIFICATION_CODE.length;

/** Accepted length of the national part of a number (without the country code). */
export const PHONE_MIN_DIGITS = 7;
export const PHONE_MAX_DIGITS = 12;

/** Keeps digits only, e.g. "059-912 34" -> "05991234". */
export function digitsOnly(text: string): string {
  return text.replace(/\D/g, '');
}

/** Drops a single leading 0 (the local trunk prefix): "0599123456" -> "599123456". */
export function toNationalNumber(text: string): string {
  return digitsOnly(text).replace(/^0/, '');
}

export function isValidPhoneNumber(text: string): boolean {
  const n = toNationalNumber(text).length;
  return n >= PHONE_MIN_DIGITS && n <= PHONE_MAX_DIGITS;
}

/** "+970" + "0599123456" -> "+970 599 123 456" (groups of three, remainder at the end). */
export function formatPhoneNumber(dialCode: string, text: string): string {
  const groups = toNationalNumber(text).match(/.{1,3}/g) ?? [];
  return [dialCode, ...groups].join(' ');
}

export function isCorrectDemoCode(code: string): boolean {
  return code === DEMO_VERIFICATION_CODE;
}
