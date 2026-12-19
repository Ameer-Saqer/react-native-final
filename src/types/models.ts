// Data models for the whole app.
// Rule: objects reference each other by ID. A chat stores `userId` or `memberIds`,
// never a copy of a user, so every screen always shows the same, current data.

export type ID = string;

/** Keys of the local sample photos. The actual image files are mapped in src/data/mediaSources.ts. */
export type ImageKey = 'photo1' | 'photo2' | 'photo3' | 'photo4' | 'photo5' | 'photo6';

// ---------- Users ----------

export type UserStatus = 'online' | 'recently' | 'lastSeen';

export interface User {
  id: ID;
  firstName: string;
  lastName?: string;
  username: string; // without the leading "@"
  phone: string;
  bio?: string;
  status: UserStatus;
  lastSeenAt?: number; // used when status is 'lastSeen'
  photoKey?: ImageKey; // without a photo, an initials avatar is shown
}

// ---------- Chats (discriminated union on `type`) ----------

interface ChatBase {
  id: ID;
  pinned: boolean;
  muted: boolean;
  unreadCount: number;
  photoKey?: ImageKey;
}

export interface PrivateChat extends ChatBase {
  type: 'private';
  userId: ID; // the other person
}

export interface GroupChat extends ChatBase {
  type: 'group';
  title: string;
  description: string;
  memberIds: ID[]; // includes the current user
  adminIds: ID[];
  createdAt: number;
}

export interface ChannelChat extends ChatBase {
  type: 'channel';
  title: string;
  description: string;
  link: string; // public link, e.g. "t.me/campustech"
  subscriberCount: number;
  notificationsOn: boolean;
  ownerId: ID;
  createdAt: number;
}

export type Chat = PrivateChat | GroupChat | ChannelChat;
export type ChatType = Chat['type'];

// ---------- Messages ----------

export interface Reaction {
  emoji: string;
  count: number;
  mine: boolean; // did the current user choose this reaction?
}

/** Delivery state of an outgoing message (one tick = sent, two ticks = read). */
export type MessageStatus = 'sent' | 'read';

export interface Message {
  id: ID;
  chatId: ID;
  senderId: ID;
  createdAt: number;
  /** 'text' and 'image' are normal messages; 'service' is a centred notice like "Group created". */
  kind: 'text' | 'image' | 'service';
  text?: string; // for image messages this is the caption
  imageKey?: ImageKey;
  status?: MessageStatus; // outgoing messages only
  views?: number; // channel posts only
  reactions?: Reaction[]; // channel posts only
}

// ---------- Shared media ----------
// Photos are NOT stored here: they are the image messages of a chat (no duplication).
// Files and links are stored as shared items that belong to a chat.

export interface SharedFile {
  id: ID;
  chatId: ID;
  kind: 'file';
  fileName: string;
  sizeKb: number;
  senderId: ID;
  createdAt: number;
}

export interface SharedLink {
  id: ID;
  chatId: ID;
  kind: 'link';
  url: string;
  title: string;
  description: string;
  senderId: ID;
  createdAt: number;
}

export type SharedItem = SharedFile | SharedLink;

// ---------- Appearance ----------

export type ThemeMode = 'light' | 'dark';
export type AccentName = 'blue' | 'green' | 'orange' | 'violet' | 'pink';

export interface Appearance {
  theme: ThemeMode;
  accent: AccentName;
  textScale: number; // 1 = default size
}

// ---------- App state ----------

export interface AuthState {
  isSignedIn: boolean;
  // The signed-in phone number is stored once, on the current user (users[currentUserId].phone).
}

export interface AppState {
  currentUserId: ID;
  auth: AuthState;
  users: Record<ID, User>;
  chats: Record<ID, Chat>;
  messages: Record<ID, Message[]>; // by chatId, oldest first
  sharedItems: SharedItem[];
  appearance: Appearance;
}

// ---------- Actions ----------
// IDs and timestamps arrive in the payload (made by the action creators),
// so the reducer stays pure: same state + same action = same result.

export type AppAction =
  | { type: 'SIGN_IN'; phoneNumber: string }
  | { type: 'SEND_MESSAGE'; chatId: ID; messageId: ID; text: string; createdAt: number }
  | { type: 'MARK_READ'; chatId: ID }
  | { type: 'TOGGLE_MUTE'; chatId: ID }
  | { type: 'START_PRIVATE_CHAT'; chatId: ID; userId: ID }
  | {
      type: 'CREATE_GROUP';
      chatId: ID;
      title: string;
      memberIds: ID[];
      createdAt: number;
      serviceMessageId: ID;
    }
  | {
      type: 'CREATE_CHANNEL';
      chatId: ID;
      title: string;
      description: string;
      link: string;
      createdAt: number;
      serviceMessageId: ID;
    }
  | { type: 'TOGGLE_CHANNEL_NOTIFICATIONS'; chatId: ID }
  | { type: 'TOGGLE_REACTION'; chatId: ID; messageId: ID; emoji: string }
  | { type: 'SET_APPEARANCE'; patch: Partial<Appearance> }
  // Phase 8A: replace the whole state with one restored from storage, or with fresh sample data.
  // The new state is built outside the reducer (it reads storage / the clock), keeping the reducer pure.
  | { type: 'HYDRATE'; state: AppState }
  | { type: 'RESET_DEMO'; state: AppState };
