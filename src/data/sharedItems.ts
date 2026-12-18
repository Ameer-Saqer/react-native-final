import type { SharedItem } from '../types/models';
import { CURRENT_USER_ID as ME } from './users';
import { ago } from './time';

// Files and links shared in chats. Photos come from image messages (see selectors).
export const sharedItems: SharedItem[] = [
  { id: 'f_1', chatId: 'c_maya', kind: 'file', fileName: 'Chat_List_Wireframe.pdf', sizeKb: 842, senderId: 'u_maya', createdAt: ago({ days: 2, hours: 3 }) },
  { id: 'f_2', chatId: 'c_maya', kind: 'file', fileName: 'icons.zip', sizeKb: 2310, senderId: 'u_maya', createdAt: ago({ hours: 3 }) },
  { id: 'f_3', chatId: 'c_maya', kind: 'file', fileName: 'Project_Notes.docx', sizeKb: 96, senderId: ME, createdAt: ago({ days: 1, hours: 8 }) },
  {
    id: 'l_1',
    chatId: 'c_maya',
    kind: 'link',
    url: 'https://reactnative.dev/docs/flatlist',
    title: 'FlatList · React Native',
    description: 'A performant interface for rendering basic, flat lists.',
    senderId: 'u_maya',
    createdAt: ago({ hours: 3 }),
  },
  {
    id: 'l_2',
    chatId: 'c_maya',
    kind: 'link',
    url: 'https://reactnavigation.org/docs/native-stack-navigator',
    title: 'Native Stack Navigator · React Navigation',
    description: 'Uses the native APIs to provide a stack of screens.',
    senderId: ME,
    createdAt: ago({ days: 1, hours: 6 }),
  },
  { id: 'f_4', chatId: 'c_team', kind: 'file', fileName: 'Project_Requirements.pdf', sizeKb: 1250, senderId: 'u_yousef', createdAt: ago({ days: 2 }) },
  {
    id: 'l_3',
    chatId: 'c_team',
    kind: 'link',
    url: 'https://docs.expo.dev/',
    title: 'Expo Documentation',
    description: 'Guides and API reference for building apps with Expo.',
    senderId: 'u_karim',
    createdAt: ago({ days: 1, hours: 2 }),
  },
];
