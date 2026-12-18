import type { ID, User } from '../types/models';
import { ago } from './time';

// All people are fictional.
export const CURRENT_USER_ID: ID = 'u_me';

export const users: User[] = [
  {
    id: CURRENT_USER_ID,
    firstName: 'Omar',
    lastName: 'Nasser',
    username: 'omar_nasser',
    phone: '+970 599 123 456',
    bio: 'Mobile developer in training',
    status: 'online',
  },
  { id: 'u_maya', firstName: 'Maya', lastName: 'Haddad', username: 'maya_h', phone: '+970 599 201 301', bio: 'UI designer. Coffee first.', status: 'online', photoKey: 'photo1' },
  { id: 'u_yousef', firstName: 'Yousef', lastName: 'Khalil', username: 'yousef_k', phone: '+970 599 202 302', bio: 'Team lead, Mobile Dev Team', status: 'recently' },
  { id: 'u_lina', firstName: 'Lina', lastName: 'Saleh', username: 'lina_saleh', phone: '+970 599 203 303', status: 'lastSeen', lastSeenAt: ago({ hours: 1, minutes: 20 }) },
  { id: 'u_karim', firstName: 'Karim', lastName: 'Mansour', username: 'karim_m', phone: '+970 599 204 304', bio: 'Backend & databases', status: 'lastSeen', lastSeenAt: ago({ minutes: 12 }) },
  { id: 'u_sara', firstName: 'Sara', lastName: 'Odeh', username: 'sara_odeh', phone: '+970 599 205 305', status: 'online' },
  { id: 'u_rami', firstName: 'Rami', lastName: 'Jaber', username: 'rami_j', phone: '+970 599 206 306', status: 'lastSeen', lastSeenAt: ago({ days: 1, hours: 3 }) },
  { id: 'u_nour', firstName: 'Nour', lastName: 'Hamdan', username: 'nour_h', phone: '+970 599 207 307', bio: 'Photography', status: 'recently' },
  { id: 'u_adam', firstName: 'Adam', lastName: 'Brooks', username: 'adam_b', phone: '+44 7700 900 123', status: 'lastSeen', lastSeenAt: ago({ hours: 5 }) },
  { id: 'u_hana', firstName: 'Hana', lastName: 'Barakat', username: 'hana_b', phone: '+970 599 209 309', status: 'online' },
  { id: 'u_zaid', firstName: 'Zaid', lastName: 'Qasem', username: 'zaid_q', phone: '+962 79 555 0101', status: 'recently' },
  { id: 'u_emily', firstName: 'Emily', lastName: 'Carter', username: 'emily_c', phone: '+1 555 0142', bio: 'QA engineer', status: 'lastSeen', lastSeenAt: ago({ days: 2 }) },
  { id: 'u_bassel', firstName: 'Bassel', lastName: 'Darwish', username: 'bassel_d', phone: '+970 599 212 312', status: 'lastSeen', lastSeenAt: ago({ minutes: 45 }) },
];
