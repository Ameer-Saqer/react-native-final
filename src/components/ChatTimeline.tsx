import { useEffect, useMemo, type RefObject } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import type { ID, ImageKey } from '../types/models';
import type { TimelineItem } from '../store/timeline';
import { useAppTheme } from '../theme/ThemeContext';
import { formatClock } from '../utils/formatTime';
import Avatar from './Avatar';
import DateSeparator from './DateSeparator';
import MessageBubble from './MessageBubble';

interface ChatTimelineProps {
  items: TimelineItem[]; // oldest first (from buildTimeline)
  listRef: RefObject<FlatList<TimelineItem> | null>;
  /** Scroll to this message once, e.g. when the chat was opened from Global Search. */
  targetMessageId?: ID;
  /** Draws a soft highlight behind this message (the search result). */
  highlightMessageId?: ID;
  onImagePress?: (messageId: ID) => void;
  /**
   * Groups: who sent each incoming message. When given, the name is shown on the first bubble
   * of a run and the avatar beside the last one (Telegram layout); name and avatar share a colour.
   */
  sender?: (senderId: ID) => SenderInfo | undefined;
  /** Channels: every post is a left-side broadcast bubble with views (no ticks, no "mine" side). */
  broadcast?: boolean;
  /** Channels: tapping a reaction chip toggles my reaction. */
  onReactionPress?: (messageId: ID, emoji: string) => void;
  /** Channels: long press opens the reaction picker. */
  onLongPressMessage?: (messageId: ID) => void;
}

export interface SenderInfo {
  name: string;
  imageKey?: ImageKey;
}

const SENDER_AVATAR = 34;

/**
 * Message list shared by Private Chat and, later, Group Chat and Channel Feed.
 * The FlatList is inverted (newest at the bottom, like every chat app): it opens at the
 * latest message without measuring, and offset 0 is always "the newest message".
 */
export default function ChatTimeline({
  items,
  listRef,
  targetMessageId,
  highlightMessageId,
  onImagePress,
  sender,
  broadcast = false,
  onReactionPress,
  onLongPressMessage,
}: ChatTimelineProps) {
  const { colors, spacing } = useAppTheme();
  const data = useMemo(() => [...items].reverse(), [items]);

  // Jump to the search result once, after the first rows are laid out.
  const targetIndex = targetMessageId ? data.findIndex(i => i.kind !== 'date' && i.message.id === targetMessageId) : -1;
  useEffect(() => {
    if (targetIndex < 0) return;
    const timer = setTimeout(() => {
      listRef.current?.scrollToIndex({ index: targetIndex, animated: false, viewPosition: 0.5 });
    }, 250);
    return () => clearTimeout(timer);
    // Only for the first opening with this target, not for every new message.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetMessageId]);

  return (
    <FlatList
      ref={listRef}
      data={data}
      inverted
      keyExtractor={item => item.key}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingVertical: spacing(2) }}
      // Rows further away than the measured ones: jump close first, then retry precisely.
      onScrollToIndexFailed={info => {
        listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false });
        setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, animated: false, viewPosition: 0.5 }), 120);
      }}
      renderItem={({ item }) => {
        if (item.kind === 'date') return <DateSeparator label={item.label} />;
        if (item.kind === 'service') return <DateSeparator label={item.message.text ?? ''} />;
        const m = item.message;
        const highlighted = m.id === highlightMessageId;
        // In a channel even the owner's posts are channel posts on the left (as in Telegram).
        const isOutgoing = broadcast ? false : item.isOutgoing;
        const info = !isOutgoing && sender ? sender(m.senderId) : undefined;
        const bubble = (
          <MessageBubble
            isOutgoing={isOutgoing}
            time={formatClock(m.createdAt)}
            text={m.text}
            imageKey={m.imageKey}
            status={isOutgoing ? m.status : undefined}
            senderName={info && item.isFirstInGroup ? info.name : undefined}
            senderSeed={m.senderId}
            views={m.views}
            reactions={m.reactions}
            isLastInGroup={broadcast ? true : item.isLastInGroup}
            onImagePress={m.kind === 'image' && onImagePress ? () => onImagePress(m.id) : undefined}
            onReactionPress={onReactionPress ? emoji => onReactionPress(m.id, emoji) : undefined}
            onLongPress={onLongPressMessage ? () => onLongPressMessage(m.id) : undefined}
          />
        );
        return (
          <View style={[styles.row, highlighted && { backgroundColor: colors.accent + '33' }]}>
            {sender && !isOutgoing ? (
              // Group layout: avatar column on the left, shown once per run of messages.
              <View style={styles.withAvatar}>
                <View style={styles.avatarSlot}>
                  {info && item.isLastInGroup ? (
                    <Avatar name={info.name} seed={m.senderId} imageKey={info.imageKey} size={SENDER_AVATAR} />
                  ) : null}
                </View>
                <View style={styles.flex}>{bubble}</View>
              </View>
            ) : (
              bubble
            )}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 1 },
  withAvatar: { flexDirection: 'row', alignItems: 'flex-end', paddingLeft: 6 },
  avatarSlot: { width: SENDER_AVATAR, marginBottom: 2 },
  flex: { flex: 1 },
});
