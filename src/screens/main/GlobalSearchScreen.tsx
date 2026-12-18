// Screen 5 — Global Search (chats and messages).
import { useMemo, useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Chat, Message } from '../../types/models';
import type { RootStackParamList } from '../../navigation/types';
import { useChatNavigation } from '../../navigation/chatRoutes';
import { useAppState } from '../../store/AppStore';
import { messagePreviewText, searchAll, selectChatRow, selectChatSubtitle, selectChatTitle } from '../../store/selectors';
import { useAppTheme } from '../../theme/ThemeContext';
import { formatChatListTime } from '../../utils/formatTime';
import { makeSnippet } from '../../utils/search';
import Avatar from '../../components/Avatar';
import ChatHeader from '../../components/ChatHeader';
import ListRow from '../../components/ListRow';
import SearchBar from '../../components/SearchBar';
import SectionHeader from '../../components/SectionHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'GlobalSearch'>;

type ResultItem = { kind: 'chat'; chat: Chat } | { kind: 'message'; message: Message };
interface ResultSection {
  key: 'chats' | 'messages';
  title: string;
  data: ResultItem[];
}

export default function GlobalSearchScreen({ navigation }: Props) {
  const state = useAppState();
  const { colors, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { openChat } = useChatNavigation();
  const [query, setQuery] = useState('');

  // Recalculated on every keystroke; the data set is small and local.
  const sections = useMemo<ResultSection[]>(() => {
    const { chats, messages } = searchAll(state, query);
    const result: ResultSection[] = [];
    if (chats.length > 0) result.push({ key: 'chats', title: 'Chats', data: chats.map(chat => ({ kind: 'chat', chat })) });
    if (messages.length > 0) {
      result.push({ key: 'messages', title: 'Messages', data: messages.map(message => ({ kind: 'message', message })) });
    }
    return result;
  }, [state, query]);

  const trimmed = query.trim();
  const now = Date.now();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ChatHeader title="Search" onBack={() => navigation.goBack()} />
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search chats and messages" autoFocus />

      <SectionList
        sections={sections}
        keyExtractor={item => (item.kind === 'chat' ? `chat-${item.chat.id}` : `message-${item.message.id}`)}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: spacing(4) + insets.bottom }}
        renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
        renderItem={({ item }) => {
          if (item.kind === 'chat') {
            const row = selectChatRow(state, item.chat, now);
            return (
              <ListRow
                left={<Avatar name={row.title} seed={row.avatarSeed} imageKey={row.avatarImageKey} online={row.online} size={46} />}
                title={row.title}
                subtitle={selectChatSubtitle(state, item.chat, now)}
                showSeparator={false}
                onPress={() => openChat(item.chat)}
              />
            );
          }
          const { message } = item;
          const chat = state.chats[message.chatId];
          if (!chat) return null;
          const row = selectChatRow(state, chat, now);
          const sender =
            chat.type === 'group' ? (message.senderId === state.currentUserId ? 'You' : state.users[message.senderId]?.firstName) : undefined;
          const snippet = makeSnippet(messagePreviewText(message), trimmed);
          return (
            <ListRow
              left={<Avatar name={row.title} seed={row.avatarSeed} imageKey={row.avatarImageKey} size={46} />}
              title={selectChatTitle(state, chat)}
              subtitle={sender ? `${sender}: ${snippet}` : snippet}
              value={formatChatListTime(message.createdAt, now)}
              showSeparator={false}
              // Opens the conversation with the matching message's ID, so the chat can scroll to it.
              onPress={() => openChat(chat, message.id)}
            />
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {trimmed === '' ? 'Search Telegram' : 'No results'}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {trimmed === '' ? 'Type a chat name or words from a message.' : `Nothing found for “${trimmed}”.`}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  empty: { alignItems: 'center', marginTop: 48, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 17, fontWeight: '500' },
  emptyText: { marginTop: 6, textAlign: 'center' },
});
