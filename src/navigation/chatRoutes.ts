import { useCallback } from 'react';
import { StackActions, useNavigation } from '@react-navigation/native';
import type { Chat, ChatType, ID } from '../types/models';
import { useAppDispatch, useAppState } from '../store/AppStore';
import type { RootStackParamList } from './types';
import { resolvePrivateChat } from './resolvePrivateChat';

/** Which route shows a chat of each type. */
export const CHAT_ROUTE = {
  private: 'PrivateChat',
  group: 'GroupChat',
  channel: 'ChannelFeed',
} as const satisfies Record<ChatType, keyof RootStackParamList>;

/** Navigation helpers shared by Chat List, Global Search, Contacts and New Message. */
export function useChatNavigation() {
  const navigation = useNavigation();
  const state = useAppState();
  const dispatch = useAppDispatch();

  const openChat = useCallback(
    (chat: Pick<Chat, 'id' | 'type'>, messageId?: ID) => {
      navigation.navigate(CHAT_ROUTE[chat.type], messageId ? { chatId: chat.id, messageId } : { chatId: chat.id });
    },
    [navigation],
  );

  /** `replace` swaps the current screen for the chat (New Message does this, like Telegram). */
  const openPrivateChatWith = useCallback(
    (userId: ID, options: { replace?: boolean } = {}) => {
      const { chatId, action } = resolvePrivateChat(state, userId);
      if (action) dispatch(action); // the store update and the navigation render together
      if (options.replace) navigation.dispatch(StackActions.replace('PrivateChat', { chatId }));
      else navigation.navigate('PrivateChat', { chatId });
    },
    [state, dispatch, navigation],
  );

  return { openChat, openPrivateChatWith };
}
