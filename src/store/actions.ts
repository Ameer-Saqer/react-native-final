import type { AppState, AppAction, Appearance, ID } from '../types/models';
import { createId, makeChannelLink } from '../utils/ids';

// Action creators: the only place that creates new IDs and timestamps.
// Screens call these and pass the result to dispatch().

export const signIn = (phoneNumber: string): AppAction => ({ type: 'SIGN_IN', phoneNumber });

export const sendMessage = (chatId: ID, text: string): AppAction => ({
  type: 'SEND_MESSAGE',
  chatId,
  text,
  messageId: createId('m'),
  createdAt: Date.now(),
});

export const markRead = (chatId: ID): AppAction => ({ type: 'MARK_READ', chatId });

export const toggleMute = (chatId: ID): AppAction => ({ type: 'TOGGLE_MUTE', chatId });

export const startPrivateChat = (userId: ID): AppAction => ({
  type: 'START_PRIVATE_CHAT',
  userId,
  chatId: createId('c'),
});

export const createGroup = (title: string, memberIds: ID[]): AppAction => ({
  type: 'CREATE_GROUP',
  title,
  memberIds,
  chatId: createId('c'),
  serviceMessageId: createId('m'),
  createdAt: Date.now(),
});

export const createChannel = (title: string, description: string): AppAction => ({
  type: 'CREATE_CHANNEL',
  title,
  description,
  link: makeChannelLink(title),
  chatId: createId('c'),
  serviceMessageId: createId('m'),
  createdAt: Date.now(),
});

export const toggleChannelNotifications = (chatId: ID): AppAction => ({
  type: 'TOGGLE_CHANNEL_NOTIFICATIONS',
  chatId,
});

export const toggleReaction = (chatId: ID, messageId: ID, emoji: string): AppAction => ({
  type: 'TOGGLE_REACTION',
  chatId,
  messageId,
  emoji,
});

export const setAppearance = (patch: Partial<Appearance>): AppAction => ({ type: 'SET_APPEARANCE', patch });

/** Fresh sample data, signed out, default appearance (Settings → Reset Demo Data). */
export const resetDemo = (state: AppState): AppAction => ({ type: 'RESET_DEMO', state });
