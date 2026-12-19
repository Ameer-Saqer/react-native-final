import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, Text, View } from 'react-native';
import type { ID } from '../types/models';
import { useAppDispatch, useAppState } from '../store/AppStore';
import { markRead, sendMessage } from '../store/actions';
import { buildTimeline, type TimelineItem } from '../store/timeline';
import { useAppTheme } from '../theme/ThemeContext';
import { useKeyboardVisible } from '../hooks/useKeyboardVisible';
import ChatTimeline, { type SenderInfo } from './ChatTimeline';
import Composer from './Composer';

interface ConversationViewProps {
  chatId: ID; // must exist in the store (screens check this first)
  /** Message to jump to and highlight (opened from Global Search). */
  messageId?: ID;
  emptyTitle: string;
  emptyText: string;
  onImagePress: (messageId: ID) => void;
  /** Groups: name and avatar of other people's messages. */
  sender?: (senderId: ID) => SenderInfo | undefined;
  /** Channels: broadcast layout, reaction taps and long-press picker (see ChatTimeline). */
  broadcast?: boolean;
  onReactionPress?: (messageId: ID, emoji: string) => void;
  onLongPressMessage?: (messageId: ID) => void;
  /** Replaces the composer (channel subscribers get a Mute/Unmute bar instead). */
  footer?: ReactNode;
  composerPlaceholder?: string;
}

const HIGHLIGHT_MS = 2500;

/**
 * Everything below a chat header: the message list, the empty state and the composer.
 * Shared by Private Chat and Group Chat (and the Channel Feed in Phase 6), so sending,
 * marking as read, jumping to a search result and keyboard handling exist only once.
 */
export default function ConversationView({
  chatId,
  messageId,
  emptyTitle,
  emptyText,
  onImagePress,
  sender,
  broadcast,
  onReactionPress,
  onLongPressMessage,
  footer,
  composerPlaceholder,
}: ConversationViewProps) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const { colors, font, spacing } = useAppTheme();
  const keyboardVisible = useKeyboardVisible();
  const listRef = useRef<FlatList<TimelineItem>>(null);
  const [draft, setDraft] = useState('');
  const [highlightId, setHighlightId] = useState(messageId);

  // Messages come straight from the store: one source of truth for the chat, the Chat List
  // preview and the search. Nothing is copied into local state.
  const messages = state.messages[chatId];
  const items = useMemo(() => buildTimeline(messages ?? [], state.currentUserId), [messages, state.currentUserId]);

  // Opening the conversation marks it as read (Chat List badge disappears).
  useEffect(() => {
    dispatch(markRead(chatId));
  }, [chatId, dispatch]);

  // The search-result highlight fades away by itself after a moment.
  useEffect(() => {
    if (!highlightId) return;
    const timer = setTimeout(() => setHighlightId(undefined), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [highlightId]);

  const send = () => {
    if (draft.trim() === '') return; // whitespace-only messages are never sent
    dispatch(sendMessage(chatId, draft));
    setDraft('');
    // Offset 0 of the inverted list is the newest message.
    requestAnimationFrame(() => listRef.current?.scrollToOffset({ offset: 0, animated: true }));
  };

  return (
    // Edge-to-edge Android: the window does not shrink for the keyboard, so padding lifts the composer.
    <KeyboardAvoidingView style={styles.flex} behavior="padding">
      {items.length > 0 ? (
        <ChatTimeline
          items={items}
          listRef={listRef}
          targetMessageId={messageId}
          highlightMessageId={highlightId}
          onImagePress={onImagePress}
          sender={sender}
          broadcast={broadcast}
          onReactionPress={onReactionPress}
          onLongPressMessage={onLongPressMessage}
        />
      ) : (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyCard, { backgroundColor: colors.serviceBubble }]}>
            <Text style={{ color: colors.serviceText, fontSize: font('body'), fontWeight: '500', textAlign: 'center' }}>{emptyTitle}</Text>
            <Text style={{ color: colors.serviceText, fontSize: font('small'), marginTop: spacing(1.5), textAlign: 'center' }}>{emptyText}</Text>
          </View>
        </View>
      )}
      {/* While the keyboard is open it already covers the navigation bar: no extra bottom gap. */}
      {footer ?? (
        <Composer value={draft} onChangeText={setDraft} onSend={send} avoidBottomInset={!keyboardVisible} placeholder={composerPlaceholder} />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyCard: { borderRadius: 16, paddingHorizontal: 20, paddingVertical: 16, maxWidth: 280 },
});
