import { useEffect, useMemo, type RefObject } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import type { ID } from '../types/models';
import type { TimelineItem } from '../store/timeline';
import { useAppTheme } from '../theme/ThemeContext';
import { formatClock } from '../utils/formatTime';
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
  /** Groups (Phase 5): name above incoming messages. */
  senderName?: (senderId: ID) => string | undefined;
}

/**
 * Message list shared by Private Chat and, later, Group Chat and Channel Feed.
 * The FlatList is inverted (newest at the bottom, like every chat app): it opens at the
 * latest message without measuring, and offset 0 is always "the newest message".
 */
export default function ChatTimeline({ items, listRef, targetMessageId, highlightMessageId, onImagePress, senderName }: ChatTimelineProps) {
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
        return (
          <View style={[styles.row, highlighted && { backgroundColor: colors.accent + '33' }]}>
            <MessageBubble
              isOutgoing={item.isOutgoing}
              time={formatClock(m.createdAt)}
              text={m.text}
              imageKey={m.imageKey}
              status={item.isOutgoing ? m.status : undefined}
              senderName={!item.isOutgoing ? senderName?.(m.senderId) : undefined}
              senderSeed={m.senderId}
              views={m.views}
              reactions={m.reactions}
              isLastInGroup={item.isLastInGroup}
              onImagePress={m.kind === 'image' && onImagePress ? () => onImagePress(m.id) : undefined}
            />
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 1 },
});
