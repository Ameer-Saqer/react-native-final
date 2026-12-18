import type { AppState, ID, Message } from '../types/models';
import { CURRENT_USER_ID, users } from '../data/users';
import { chats } from '../data/chats';
import { messages } from '../data/messages';
import { sharedItems } from '../data/sharedItems';

function byId<T extends { id: ID }>(items: T[]): Record<ID, T> {
  const result: Record<ID, T> = {};
  for (const item of items) result[item.id] = item;
  return result;
}

function groupByChat(list: Message[]): Record<ID, Message[]> {
  const result: Record<ID, Message[]> = {};
  for (const m of list) (result[m.chatId] ??= []).push(m);
  for (const chatId of Object.keys(result)) result[chatId].sort((a, b) => a.createdAt - b.createdAt);
  return result;
}

export function createInitialState(): AppState {
  return {
    currentUserId: CURRENT_USER_ID,
    auth: { isSignedIn: false },
    users: byId(users),
    chats: byId(chats),
    messages: groupByChat(messages),
    sharedItems,
    appearance: { theme: 'light', accent: 'blue', textScale: 1 },
  };
}
