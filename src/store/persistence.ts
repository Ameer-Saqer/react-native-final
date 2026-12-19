// Saving and restoring the demo state (pure functions, no React, no AsyncStorage — testable in Node).
//
// Saved: sign-in flag, the fictional phone number, chats (incl. created groups/channels, mute and
// notification state, unread counts), messages (incl. sent messages and reactions) and appearance.
// Not saved: contacts and shared files — they always come from the sample data.
// Never saved: any verification code (the demo code is a constant in the source, not state).
import type { AppState, Appearance, Chat, ID, Message, Reaction } from '../types/models';
import { ACCENT_NAMES } from '../theme/palettes';
import { clampTextScale } from '../theme/typography';

export const STORAGE_KEY = 'telegram-rn-final:demo-state';
export const STORAGE_VERSION = 1;

interface SavedState {
  version: number;
  savedAt: number;
  isSignedIn: boolean;
  phone: string;
  chats: Record<ID, Chat>;
  messages: Record<ID, Message[]>;
  appearance: Appearance;
}

export function serializeState(state: AppState, now: number = Date.now()): string {
  const saved: SavedState = {
    version: STORAGE_VERSION,
    savedAt: now,
    isSignedIn: state.auth.isSignedIn,
    phone: state.users[state.currentUserId]?.phone ?? '',
    chats: state.chats,
    messages: state.messages,
    appearance: state.appearance,
  };
  return JSON.stringify(saved);
}

export type RestoreResult = { state: AppState; status: 'empty' | 'restored' | 'outdated' | 'corrupted' };

/**
 * Builds the state to start with. Missing, outdated or unreadable data gives the fresh sample
 * state; a readable save with a few broken items keeps everything that is valid.
 */
export function restoreState(raw: string | null | undefined, initial: AppState): RestoreResult {
  if (raw === null || raw === undefined || raw === '') return { state: initial, status: 'empty' };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { state: initial, status: 'corrupted' };
  }
  if (!isObject(data)) return { state: initial, status: 'corrupted' };
  if (data.version !== STORAGE_VERSION) return { state: initial, status: 'outdated' };
  if (!isObject(data.chats) || !isObject(data.messages)) return { state: initial, status: 'corrupted' };

  const userIds = new Set(Object.keys(initial.users));

  // Chats: sample chats first, then every valid saved chat on top (saved values win).
  const chats: Record<ID, Chat> = { ...initial.chats };
  for (const [id, value] of Object.entries(data.chats)) {
    const chat = validChat(value, id, userIds, initial.currentUserId);
    if (chat) chats[id] = chat;
  }

  // Messages: only for chats that exist; each message checked on its own.
  const messages: Record<ID, Message[]> = {};
  for (const chatId of Object.keys(chats)) {
    const saved = data.messages[chatId];
    if (Array.isArray(saved)) {
      const valid = saved.filter((m): m is Message => isValidMessage(m, chatId));
      const seen = new Set<ID>();
      messages[chatId] = valid.filter(m => (seen.has(m.id) ? false : (seen.add(m.id), true))).sort((a, b) => a.createdAt - b.createdAt);
    } else {
      messages[chatId] = initial.messages[chatId] ?? [];
    }
  }

  const me = initial.users[initial.currentUserId];
  const phone = typeof data.phone === 'string' && data.phone.trim() !== '' ? data.phone.trim().slice(0, 32) : me.phone;
  const isSignedIn = data.isSignedIn === true;

  return {
    status: 'restored',
    state: {
      ...initial,
      auth: { ...initial.auth, isSignedIn },
      users: { ...initial.users, [me.id]: { ...me, phone } },
      chats,
      messages,
      appearance: validAppearance(data.appearance, initial.appearance),
    },
  };
}

// ---------- validation helpers ----------

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
const IMAGE_KEYS = new Set(['photo1', 'photo2', 'photo3', 'photo4', 'photo5', 'photo6']);

function validAppearance(v: unknown, fallback: Appearance): Appearance {
  if (!isObject(v)) return fallback;
  return {
    theme: v.theme === 'dark' || v.theme === 'light' ? v.theme : fallback.theme,
    accent: isStr(v.accent) && (ACCENT_NAMES as string[]).includes(v.accent) ? (v.accent as Appearance['accent']) : fallback.accent,
    textScale: isNum(v.textScale) ? clampTextScale(v.textScale) : fallback.textScale,
  };
}

function validChat(v: unknown, id: ID, userIds: Set<ID>, me: ID): Chat | undefined {
  if (!isObject(v) || v.id !== id || !isBool(v.pinned) || !isBool(v.muted) || !isNum(v.unreadCount) || v.unreadCount < 0) return undefined;
  const base = { id, pinned: v.pinned, muted: v.muted, unreadCount: Math.floor(v.unreadCount), photoKey: validImageKey(v.photoKey) };
  if (v.type === 'private') {
    return isStr(v.userId) && userIds.has(v.userId) && v.userId !== me ? { ...base, type: 'private', userId: v.userId } : undefined;
  }
  if (v.type === 'group') {
    if (!isStr(v.title) || v.title.trim() === '' || !Array.isArray(v.memberIds) || !Array.isArray(v.adminIds) || !isNum(v.createdAt)) return undefined;
    const memberIds = [...new Set(v.memberIds.filter((m): m is string => isStr(m) && userIds.has(m)))];
    if (memberIds.length < 2) return undefined;
    const adminIds = v.adminIds.filter((a): a is string => isStr(a) && memberIds.includes(a));
    return { ...base, type: 'group', title: v.title, description: isStr(v.description) ? v.description : '', memberIds, adminIds, createdAt: v.createdAt };
  }
  if (v.type === 'channel') {
    if (!isStr(v.title) || v.title.trim() === '' || !isStr(v.link) || !isNum(v.subscriberCount) || !isStr(v.ownerId) || !isNum(v.createdAt)) return undefined;
    const notificationsOn = isBool(v.notificationsOn) ? v.notificationsOn : !v.muted;
    return {
      ...base,
      muted: !notificationsOn, // keep the two flags in step (Phase 6 rule)
      type: 'channel',
      title: v.title,
      description: isStr(v.description) ? v.description : '',
      link: v.link,
      subscriberCount: Math.max(1, Math.floor(v.subscriberCount)),
      notificationsOn,
      ownerId: v.ownerId,
      createdAt: v.createdAt,
    };
  }
  return undefined;
}

function validImageKey(v: unknown) {
  return isStr(v) && IMAGE_KEYS.has(v) ? (v as Message['imageKey']) : undefined;
}

function isValidReaction(r: unknown): r is Reaction {
  return isObject(r) && isStr(r.emoji) && r.emoji !== '' && isNum(r.count) && r.count >= 1 && isBool(r.mine);
}

function isValidMessage(v: unknown, chatId: ID): boolean {
  if (!isObject(v) || !isStr(v.id) || v.chatId !== chatId || !isStr(v.senderId) || !isNum(v.createdAt)) return false;
  if (v.kind !== 'text' && v.kind !== 'image' && v.kind !== 'service') return false;
  if (v.text !== undefined && !isStr(v.text)) return false;
  if (v.kind === 'image' && !IMAGE_KEYS.has(v.imageKey as string)) return false;
  if (v.kind === 'text' && (!isStr(v.text) || v.text.trim() === '')) return false;
  if (v.status !== undefined && v.status !== 'sent' && v.status !== 'read') return false;
  if (v.views !== undefined && !isNum(v.views)) return false;
  if (v.reactions !== undefined) {
    if (!Array.isArray(v.reactions) || !v.reactions.every(isValidReaction)) return false;
    if (v.reactions.filter(r => (r as Reaction).mine).length > 1) return false; // one reaction per user
  }
  return true;
}
