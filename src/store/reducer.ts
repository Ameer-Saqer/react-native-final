import type { AppAction, AppState, Chat, ID, Message, Reaction } from '../types/models';
import { clampTextScale } from '../theme/typography';

// Pure reducer: never changes the old state, always returns a new object for what changed.
// Invalid actions (unknown chat, empty text, ...) return the same state unchanged.

function updateChat(state: AppState, chatId: ID, change: (chat: Chat) => Chat): AppState {
  const chat = state.chats[chatId];
  if (!chat) return state;
  return { ...state, chats: { ...state.chats, [chatId]: change(chat) } };
}

function appendMessage(state: AppState, message: Message): AppState {
  const list = state.messages[message.chatId] ?? [];
  return { ...state, messages: { ...state.messages, [message.chatId]: [...list, message] } };
}

/** One reaction per user (like Telegram): choosing a new emoji moves the user's reaction. */
export function toggleReaction(reactions: Reaction[], emoji: string): Reaction[] {
  const alreadyMine = reactions.some(r => r.emoji === emoji && r.mine);
  const withoutMine = reactions
    .map(r => (r.mine ? { ...r, count: r.count - 1, mine: false } : r))
    .filter(r => r.count > 0);
  if (alreadyMine) return withoutMine; // tapping your own reaction removes it

  const existing = withoutMine.find(r => r.emoji === emoji);
  if (existing) {
    return withoutMine.map(r => (r.emoji === emoji ? { ...r, count: r.count + 1, mine: true } : r));
  }
  return [...withoutMine, { emoji, count: 1, mine: true }];
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SIGN_IN': {
      const me = state.users[state.currentUserId];
      const phone = action.phoneNumber.trim();
      if (!me || phone === '') return state;
      return {
        ...state,
        auth: { ...state.auth, isSignedIn: true },
        users: { ...state.users, [me.id]: { ...me, phone } },
      };
    }

    case 'SEND_MESSAGE': {
      const chat = state.chats[action.chatId];
      const text = action.text.trim();
      if (!chat || text === '') return state;
      if (chat.type === 'channel' && chat.ownerId !== state.currentUserId) return state; // only the owner posts

      const message: Message = {
        id: action.messageId,
        chatId: chat.id,
        senderId: state.currentUserId,
        createdAt: action.createdAt,
        kind: 'text',
        text,
        ...(chat.type === 'channel' ? { views: 1, reactions: [] } : { status: 'sent' as const }),
      };
      return appendMessage(state, message);
    }

    case 'MARK_READ': {
      const chat = state.chats[action.chatId];
      if (!chat || chat.unreadCount === 0) return state;
      return updateChat(state, chat.id, c => ({ ...c, unreadCount: 0 }));
    }

    case 'TOGGLE_MUTE':
      return updateChat(state, action.chatId, c => ({ ...c, muted: !c.muted }));

    case 'START_PRIVATE_CHAT': {
      if (!state.users[action.userId] || action.userId === state.currentUserId) return state;
      const exists = Object.values(state.chats).some(c => c.type === 'private' && c.userId === action.userId);
      if (exists || state.chats[action.chatId]) return state;
      const chat: Chat = {
        id: action.chatId,
        type: 'private',
        userId: action.userId,
        pinned: false,
        muted: false,
        unreadCount: 0,
      };
      return { ...state, chats: { ...state.chats, [chat.id]: chat }, messages: { ...state.messages, [chat.id]: [] } };
    }

    case 'CREATE_GROUP': {
      const title = action.title.trim();
      const me = state.currentUserId;
      const others = [...new Set(action.memberIds)].filter(id => id !== me && state.users[id]);
      if (title === '' || others.length === 0 || state.chats[action.chatId]) return state;

      const chat: Chat = {
        id: action.chatId,
        type: 'group',
        title,
        description: '',
        memberIds: [me, ...others],
        adminIds: [me],
        createdAt: action.createdAt,
        pinned: false,
        muted: false,
        unreadCount: 0,
      };
      const notice: Message = {
        id: action.serviceMessageId,
        chatId: chat.id,
        senderId: me,
        createdAt: action.createdAt,
        kind: 'service',
        text: `${state.users[me]?.firstName ?? 'You'} created the group "${title}"`,
      };
      return appendMessage({ ...state, chats: { ...state.chats, [chat.id]: chat } }, notice);
    }

    case 'CREATE_CHANNEL': {
      const title = action.title.trim();
      if (title === '' || state.chats[action.chatId]) return state;

      const chat: Chat = {
        id: action.chatId,
        type: 'channel',
        title,
        description: action.description.trim(),
        link: action.link,
        subscriberCount: 1,
        notificationsOn: true,
        ownerId: state.currentUserId,
        createdAt: action.createdAt,
        pinned: false,
        muted: false,
        unreadCount: 0,
      };
      const notice: Message = {
        id: action.serviceMessageId,
        chatId: chat.id,
        senderId: state.currentUserId,
        createdAt: action.createdAt,
        kind: 'service',
        text: 'Channel created',
      };
      return appendMessage({ ...state, chats: { ...state.chats, [chat.id]: chat } }, notice);
    }

    case 'TOGGLE_CHANNEL_NOTIFICATIONS':
      return updateChat(state, action.chatId, c =>
        c.type === 'channel' ? { ...c, notificationsOn: !c.notificationsOn } : c,
      );

    case 'TOGGLE_REACTION': {
      const list = state.messages[action.chatId];
      if (!list || !list.some(m => m.id === action.messageId)) return state;
      const updated = list.map(m =>
        m.id === action.messageId ? { ...m, reactions: toggleReaction(m.reactions ?? [], action.emoji) } : m,
      );
      return { ...state, messages: { ...state.messages, [action.chatId]: updated } };
    }

    case 'SET_APPEARANCE': {
      const next = { ...state.appearance, ...action.patch };
      if (action.patch.textScale !== undefined) next.textScale = clampTextScale(action.patch.textScale);
      return { ...state, appearance: next };
    }

    default:
      return state;
  }
}
