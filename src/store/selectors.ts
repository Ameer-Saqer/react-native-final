import type { AppState, Chat, ChannelChat, GroupChat, ID, Message, SharedFile, SharedLink, User } from '../types/models';
import { formatLastSeen } from '../utils/formatTime';
import { fullName } from '../utils/names';

// Selectors read and derive values from the state. They never change it.
// Derived values (previews, order, counts, search results) are calculated here instead of stored.

export const selectCurrentUser = (state: AppState): User => state.users[state.currentUserId];

export const selectUser = (state: AppState, userId: ID): User | undefined => state.users[userId];

export const selectChat = (state: AppState, chatId: ID): Chat | undefined => state.chats[chatId];

export const selectMessages = (state: AppState, chatId: ID): Message[] => state.messages[chatId] ?? [];

export function selectLastMessage(state: AppState, chatId: ID): Message | undefined {
  const list = state.messages[chatId];
  return list && list.length > 0 ? list[list.length - 1] : undefined;
}

/** Display name of any chat: the other person's name for private chats, the title otherwise. */
export function selectChatTitle(state: AppState, chat: Chat): string {
  if (chat.type !== 'private') return chat.title;
  const user = state.users[chat.userId];
  return user ? fullName(user) : 'Deleted Account';
}

/** "online", "last seen recently", "last seen 12 minutes ago". */
export function selectUserStatusText(user: User, now: number = Date.now()): string {
  if (user.status === 'online') return 'online';
  if (user.status === 'recently' || user.lastSeenAt === undefined) return 'last seen recently';
  return formatLastSeen(user.lastSeenAt, now);
}

/** Header subtitle: a status for private chats, member or subscriber counts otherwise. */
export function selectChatSubtitle(state: AppState, chat: Chat, now: number = Date.now()): string {
  if (chat.type === 'private') {
    const user = state.users[chat.userId];
    return user ? selectUserStatusText(user, now) : '';
  }
  if (chat.type === 'group') {
    const online = chat.memberIds.filter(id => state.users[id]?.status === 'online').length;
    const members = `${chat.memberIds.length} members`;
    return online > 0 ? `${members}, ${online} online` : members;
  }
  return `${chat.subscriberCount.toLocaleString('en-US')} subscribers`;
}

/** Chat list order: pinned chats first, then by latest activity (newest first). */
export function selectChatList(state: AppState): Chat[] {
  const lastActivity = (chat: Chat): number =>
    selectLastMessage(state, chat.id)?.createdAt ?? (chat.type === 'private' ? 0 : chat.createdAt);
  return Object.values(state.chats).sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return lastActivity(b) - lastActivity(a);
  });
}

export function selectUnreadTotal(state: AppState): number {
  return Object.values(state.chats).reduce((sum, chat) => sum + (chat.muted ? 0 : chat.unreadCount), 0);
}

/** All people except the current user, sorted A–Z (Contacts screen). */
export function selectContacts(state: AppState): User[] {
  return Object.values(state.users)
    .filter(user => user.id !== state.currentUserId)
    .sort((a, b) => fullName(a).localeCompare(fullName(b)));
}

/** The private chat with a user, if one exists. */
export function selectPrivateChatId(state: AppState, userId: ID): ID | undefined {
  return Object.values(state.chats).find(c => c.type === 'private' && c.userId === userId)?.id;
}

export interface GroupMember {
  user: User;
  isAdmin: boolean;
}

/** Members of a group in their stored order, each marked admin or not. */
export function selectGroupMembers(state: AppState, chatId: ID): GroupMember[] {
  const chat = state.chats[chatId];
  if (!chat || chat.type !== 'group') return [];
  return chat.memberIds
    .map(id => state.users[id])
    .filter((user): user is User => user !== undefined)
    .map(user => ({ user, isAdmin: chat.adminIds.includes(user.id) }));
}

export const isGroup = (chat: Chat | undefined): chat is GroupChat => chat?.type === 'group';
export const isChannel = (chat: Chat | undefined): chat is ChannelChat => chat?.type === 'channel';

export interface SharedMedia {
  photos: Message[]; // image messages, newest first
  files: SharedFile[];
  links: SharedLink[];
}

/** Content of the three Shared Media tabs for one chat only. */
export function selectSharedMedia(state: AppState, chatId: ID): SharedMedia {
  const photos = selectMessages(state, chatId)
    .filter(m => m.kind === 'image' && m.imageKey !== undefined)
    .slice()
    .reverse();
  const items = state.sharedItems.filter(item => item.chatId === chatId).sort((a, b) => b.createdAt - a.createdAt);
  return {
    photos,
    files: items.filter((item): item is SharedFile => item.kind === 'file'),
    links: items.filter((item): item is SharedLink => item.kind === 'link'),
  };
}

export interface SearchResults {
  chats: Chat[];
  messages: Message[]; // newest first
}

/** Global Search: chats whose name or @username matches, and messages whose text matches. */
export function searchAll(state: AppState, query: string): SearchResults {
  const q = query.trim().toLowerCase();
  if (q === '') return { chats: [], messages: [] };

  const chats = selectChatList(state).filter(chat => {
    if (selectChatTitle(state, chat).toLowerCase().includes(q)) return true;
    if (chat.type === 'private') return state.users[chat.userId]?.username.toLowerCase().includes(q) ?? false;
    return false;
  });

  const messages = Object.values(state.messages)
    .flat()
    .filter(m => m.kind !== 'service' && (m.text ?? '').toLowerCase().includes(q))
    .sort((a, b) => b.createdAt - a.createdAt);

  return { chats, messages };
}
