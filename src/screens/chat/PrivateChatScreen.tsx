// Screen 8 — Private Chat.
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { markRead, sendMessage } from '../../store/actions';
import { selectChatSubtitle } from '../../store/selectors';
import { buildTimeline, selectPrivateChatUser, type TimelineItem } from '../../store/timeline';
import { useAppTheme } from '../../theme/ThemeContext';
import { useKeyboardVisible } from '../../hooks/useKeyboardVisible';
import { fullName } from '../../utils/names';
import ChatHeader from '../../components/ChatHeader';
import ChatTimeline from '../../components/ChatTimeline';
import Composer from '../../components/Composer';
import NotFound from '../../components/NotFound';

type Props = NativeStackScreenProps<RootStackParamList, 'PrivateChat'>;

const HIGHLIGHT_MS = 2500;

export default function PrivateChatScreen({ navigation, route }: Props) {
  const { chatId, messageId } = route.params;
  const state = useAppState();
  const dispatch = useAppDispatch();
  const { colors, font, spacing } = useAppTheme();
  const keyboardVisible = useKeyboardVisible();
  const listRef = useRef<FlatList<TimelineItem>>(null);
  const [draft, setDraft] = useState('');
  const [highlightId, setHighlightId] = useState(messageId);

  const chat = state.chats[chatId];
  const user = selectPrivateChatUser(state, chatId);
  // Messages come straight from the store: one source of truth for the chat, the Chat List
  // preview and the search. Nothing is copied into local state.
  const messages = state.messages[chatId];
  const items = useMemo(() => buildTimeline(messages ?? [], state.currentUserId), [messages, state.currentUserId]);

  // Opening the conversation marks it as read (Chat List badge disappears).
  useEffect(() => {
    if (user) dispatch(markRead(chatId));
  }, [chatId, user, dispatch]);

  // The search-result highlight fades away by itself after a moment.
  useEffect(() => {
    if (!highlightId) return;
    const timer = setTimeout(() => setHighlightId(undefined), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [highlightId]);

  if (!chat || !user) {
    return <NotFound title="Chat not found" message="This conversation does not exist or is not a private chat." onBack={() => navigation.goBack()} />;
  }

  const name = fullName(user);
  const send = () => {
    if (draft.trim() === '') return; // whitespace-only messages are never sent
    dispatch(sendMessage(chatId, draft));
    setDraft('');
    // Offset 0 of the inverted list is the newest message.
    requestAnimationFrame(() => listRef.current?.scrollToOffset({ offset: 0, animated: true }));
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.chatBackground }]}>
      <ChatHeader
        title={name}
        subtitle={selectChatSubtitle(state, chat)}
        avatar={{ seed: chat.id, imageKey: user.photoKey, name }}
        onBack={() => navigation.goBack()}
        onPressTitle={() => navigation.navigate('ContactProfile', { chatId })}
      />
      {/* Edge-to-edge Android: the window does not shrink for the keyboard, so padding lifts the composer. */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        {items.length > 0 ? (
          <ChatTimeline
            items={items}
            listRef={listRef}
            targetMessageId={messageId}
            highlightMessageId={highlightId}
            onImagePress={id => navigation.navigate('MediaViewer', { chatId, messageId: id })}
          />
        ) : (
          <View style={styles.emptyWrap}>
            <View style={[styles.emptyCard, { backgroundColor: colors.serviceBubble }]}>
              <Text style={{ color: colors.serviceText, fontSize: font('body'), fontWeight: '500', textAlign: 'center' }}>No messages here yet…</Text>
              <Text style={{ color: colors.serviceText, fontSize: font('small'), marginTop: spacing(1.5), textAlign: 'center' }}>
                Send a message to start the conversation with {user.firstName}.
              </Text>
            </View>
          </View>
        )}
        <Composer value={draft} onChangeText={setDraft} onSend={send} avoidBottomInset={!keyboardVisible} />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyCard: { borderRadius: 16, paddingHorizontal: 20, paddingVertical: 16, maxWidth: 280 },
});
