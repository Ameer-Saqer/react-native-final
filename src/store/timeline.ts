// Pure helpers that turn a chat's messages into rows for the message list.
// Used by Private Chat now, and by Group Chat / Channel Feed in later phases.
import type { AppState, ID, Message, User } from '../types/models';
import { formatDateSeparator, isDifferentDay } from '../utils/formatTime';
import { selectMessages } from './selectors';

export type TimelineItem =
  | { kind: 'date'; key: string; label: string }
  | { kind: 'service'; key: string; message: Message }
  | { kind: 'message'; key: string; message: Message; isOutgoing: boolean; isFirstInGroup: boolean; isLastInGroup: boolean };

/**
 * Rows in reading order (oldest first): a date pill before the first message of each day,
 * service notices as pills, and normal messages. `isLastInGroup` is true for the last bubble
 * of a run from the same sender on the same day (that bubble gets the "tail").
 */
export function buildTimeline(messages: readonly Message[], currentUserId: ID, now: number = Date.now()): TimelineItem[] {
  const items: TimelineItem[] = [];
  messages.forEach((message, i) => {
    const prev = messages[i - 1];
    const next = messages[i + 1];
    if (!prev || isDifferentDay(prev.createdAt, message.createdAt)) {
      items.push({ kind: 'date', key: `date-${message.id}`, label: formatDateSeparator(message.createdAt, now) });
    }
    if (message.kind === 'service') {
      items.push({ kind: 'service', key: message.id, message });
      return;
    }
    const endsRun =
      !next || next.kind === 'service' || next.senderId !== message.senderId || isDifferentDay(message.createdAt, next.createdAt);
    const startsRun =
      !prev || prev.kind === 'service' || prev.senderId !== message.senderId || isDifferentDay(prev.createdAt, message.createdAt);
    items.push({
      kind: 'message',
      key: message.id,
      message,
      isOutgoing: message.senderId === currentUserId,
      isFirstInGroup: startsRun, // groups show the sender's name here
      isLastInGroup: endsRun, // tail corner (and, in groups, the sender's avatar) here
    });
  });
  return items;
}

/** Position of a message in the rows, or -1 (unknown or missing ID). Used to jump to a search result. */
export function findTimelineIndex(items: readonly TimelineItem[], messageId: ID | undefined): number {
  if (!messageId) return -1;
  return items.findIndex(item => item.kind !== 'date' && item.message.id === messageId);
}

/** The other person of a private chat, or undefined for a wrong ID or a group/channel. */
export function selectPrivateChatUser(state: AppState, chatId: ID | undefined): User | undefined {
  const chat = chatId ? state.chats[chatId] : undefined;
  return chat?.type === 'private' ? state.users[chat.userId] : undefined;
}

// ---------- Media Viewer ----------

/** The photos of one chat in the order they were sent (oldest first) — the viewer's swipe order. */
export function selectChatPhotos(state: AppState, chatId: ID): Message[] {
  return selectMessages(state, chatId).filter(m => m.kind === 'image' && m.imageKey !== undefined);
}

/** Index of the opened photo; falls back to the first photo when the ID is not one of them. */
export function viewerStartIndex(photos: readonly Message[], messageId: ID | undefined): number {
  const index = photos.findIndex(p => p.id === messageId);
  return index === -1 ? 0 : index;
}

/** Keeps an index inside 0…count-1 (no wrapping past the first or last photo). */
export function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(Math.max(index, 0), count - 1);
}
