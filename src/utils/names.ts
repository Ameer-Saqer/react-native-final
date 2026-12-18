import type { User } from '../types/models';

export function fullName(user: Pick<User, 'firstName' | 'lastName'>): string {
  return user.lastName ? `${user.firstName} ${user.lastName}` : user.firstName;
}

/** "Maya Haddad" -> "MH", "Campus Tech News" -> "CT", "omar" -> "O". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0] ?? '';
  const second = parts.length > 1 ? parts[1][0] ?? '' : '';
  return (first + second).toUpperCase();
}

/** Stable number from a string, used to pick the same avatar colour for the same id every time. */
export function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) | 0;
  return Math.abs(hash);
}
