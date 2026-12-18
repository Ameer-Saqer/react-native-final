import type { ID, Message } from '../types/models';
import { CURRENT_USER_ID as ME } from './users';
import { ago } from './time';

type Extra = Partial<Omit<Message, 'id' | 'chatId' | 'senderId' | 'createdAt'>>;

let counter = 0;
/** Small builder to keep the sample data readable. Messages are listed oldest first. */
function msg(chatId: ID, senderId: ID, createdAt: number, text: string | undefined, extra: Extra = {}): Message {
  counter += 1;
  return { id: `m_${chatId}_${counter}`, chatId, senderId, createdAt, kind: 'text', text, ...extra };
}
const out = { status: 'read' as const }; // outgoing and already read

export const messages: Message[] = [
  // ---- Maya (private, pinned, has photos for Shared Media) ----
  msg('c_maya', 'u_maya', ago({ days: 3, hours: 4 }), 'Hi! Did you finish the chat list design?'),
  msg('c_maya', ME, ago({ days: 3, hours: 4, minutes: -6 }), 'Almost, sending screenshots tonight.', out),
  msg('c_maya', 'u_maya', ago({ days: 2, hours: 6 }), undefined, { kind: 'image', imageKey: 'photo1', text: 'Sunset from the roof' }),
  msg('c_maya', 'u_maya', ago({ days: 2, hours: 6, minutes: -1 }), undefined, { kind: 'image', imageKey: 'photo2' }),
  msg('c_maya', ME, ago({ days: 2, hours: 5 }), 'These colours would make great wallpapers', out),
  msg('c_maya', ME, ago({ days: 1, hours: 2 }), undefined, { kind: 'image', imageKey: 'photo5', text: 'My setup for the project', status: 'read' }),
  msg('c_maya', 'u_maya', ago({ days: 1, hours: 1 }), undefined, { kind: 'image', imageKey: 'photo4' }),
  msg('c_maya', 'u_maya', ago({ hours: 3 }), 'I shared the style guide link and the icons file 👇'),
  msg('c_maya', ME, ago({ hours: 2, minutes: 40 }), 'Got them, thank you!', out),
  msg('c_maya', 'u_maya', ago({ minutes: 25 }), 'See you at the review tomorrow 🙂'),

  // ---- Mobile Dev Team (group, pinned, 3 unread) ----
  msg('c_team', 'u_yousef', ago({ days: 30 }), 'Yousef created the group "Mobile Dev Team"', { kind: 'service' }),
  msg('c_team', 'u_yousef', ago({ days: 1, hours: 5 }), 'Reminder: demo videos are due next week.'),
  msg('c_team', 'u_karim', ago({ days: 1, hours: 4 }), 'Is the API part required or is local data enough?'),
  msg('c_team', 'u_yousef', ago({ days: 1, hours: 4, minutes: -3 }), 'Local data is enough. Focus on the UI and navigation.'),
  msg('c_team', ME, ago({ days: 1, hours: 3 }), 'Great, I will start with the chat screens.', out),
  msg('c_team', 'u_maya', ago({ hours: 4 }), undefined, { kind: 'image', imageKey: 'photo3', text: 'Dark theme idea' }),
  msg('c_team', 'u_sara', ago({ hours: 2 }), 'Looks amazing! Can we use it for the settings screen?'),
  msg('c_team', 'u_nour', ago({ hours: 1, minutes: 30 }), 'I can take photos for the media screens.'),
  msg('c_team', 'u_yousef', ago({ minutes: 50 }), 'Meeting at 6 pm, everyone please join.'),

  // ---- Campus Tech News (channel, 2 unread) ----
  msg('c_news', 'u_yousef', ago({ days: 2, hours: 8 }), 'Welcome to Campus Tech News! Weekly tips about mobile development.', {
    views: 1530,
    reactions: [{ emoji: '👍', count: 48, mine: false }, { emoji: '🔥', count: 12, mine: false }],
  }),
  msg('c_news', 'u_yousef', ago({ days: 1, hours: 9 }), undefined, {
    kind: 'image',
    imageKey: 'photo6',
    text: 'Field trip next Thursday. Register before Monday.',
    views: 1102,
    reactions: [{ emoji: '❤️', count: 64, mine: true }, { emoji: '😮', count: 5, mine: false }],
  }),
  msg('c_news', 'u_yousef', ago({ hours: 6 }), 'Tip: use FlatList for long lists. It only renders the rows on screen.', {
    views: 860,
    reactions: [{ emoji: '👍', count: 31, mine: false }],
  }),
  msg('c_news', 'u_yousef', ago({ hours: 1 }), 'Workshop today at 4 pm: building reusable components in React Native.', {
    views: 412,
    reactions: [{ emoji: '🎉', count: 9, mine: false }],
  }),

  // ---- Yousef (2 unread) ----
  msg('c_yousef', ME, ago({ days: 1, hours: 7 }), 'Can you check my navigation setup?', out),
  msg('c_yousef', 'u_yousef', ago({ hours: 1, minutes: 10 }), 'Sure, send me the repo link.'),
  msg('c_yousef', 'u_yousef', ago({ hours: 1, minutes: 9 }), 'And the README too, please.'),

  // ---- Lina (muted, 5 unread) ----
  msg('c_lina', 'u_lina', ago({ hours: 7 }), 'Study group today?'),
  msg('c_lina', 'u_lina', ago({ hours: 6, minutes: 58 }), 'Library, second floor'),
  msg('c_lina', 'u_lina', ago({ hours: 6, minutes: 55 }), 'Bring the slides from chapter 2'),
  msg('c_lina', 'u_lina', ago({ hours: 6, minutes: 50 }), 'And snacks 😄'),
  msg('c_lina', 'u_lina', ago({ hours: 6, minutes: 49 }), 'See you at 5'),

  // ---- Karim (last outgoing message read) ----
  msg('c_karim', 'u_karim', ago({ days: 4 }), 'Did the reducer tests pass?'),
  msg('c_karim', ME, ago({ days: 4, minutes: -15 }), 'Yes, all 12 checks passed ✅', out),

  // ---- Sara (last outgoing message only sent, not read) ----
  msg('c_sara', 'u_sara', ago({ days: 6 }), 'Thanks for the notes!'),
  msg('c_sara', ME, ago({ days: 5 }), 'Anytime. Good luck with the exam!', { status: 'sent' }),

  // ---- Adam ----
  msg('c_adam', 'u_adam', ago({ days: 8 }), 'Hey, are you joining the hackathon?'),
  msg('c_adam', ME, ago({ days: 8, minutes: -30 }), 'Yes! Our team is building a campus app.', out),
  msg('c_adam', 'u_adam', ago({ days: 7 }), 'Nice, good luck 👍'),
];
