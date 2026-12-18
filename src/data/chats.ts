import type { Chat } from '../types/models';
import { CURRENT_USER_ID } from './users';
import { ago } from './time';

// 8 sample conversations: 6 private, 1 group, 1 channel.
// Covers: pinned (Maya, Mobile Dev Team), unread (Yousef, team, channel), muted (Lina).
export const chats: Chat[] = [
  { id: 'c_maya', type: 'private', userId: 'u_maya', pinned: true, muted: false, unreadCount: 0 },
  {
    id: 'c_team',
    type: 'group',
    title: 'Mobile Dev Team',
    description: 'Course project group: React Native, design reviews and deadlines.',
    memberIds: [CURRENT_USER_ID, 'u_yousef', 'u_maya', 'u_karim', 'u_sara', 'u_nour'],
    adminIds: ['u_yousef'],
    createdAt: ago({ days: 30 }),
    pinned: true,
    muted: false,
    unreadCount: 3,
  },
  {
    id: 'c_news',
    type: 'channel',
    title: 'Campus Tech News',
    description: 'Short updates about mobile development, tools and student events.',
    link: 't.me/campustechnews',
    subscriberCount: 1284,
    notificationsOn: true,
    ownerId: 'u_yousef',
    createdAt: ago({ days: 90 }),
    pinned: false,
    muted: false,
    unreadCount: 2,
  },
  { id: 'c_yousef', type: 'private', userId: 'u_yousef', pinned: false, muted: false, unreadCount: 2 },
  { id: 'c_lina', type: 'private', userId: 'u_lina', pinned: false, muted: true, unreadCount: 5 },
  { id: 'c_karim', type: 'private', userId: 'u_karim', pinned: false, muted: false, unreadCount: 0 },
  { id: 'c_sara', type: 'private', userId: 'u_sara', pinned: false, muted: false, unreadCount: 0 },
  { id: 'c_adam', type: 'private', userId: 'u_adam', pinned: false, muted: false, unreadCount: 0 },
];
