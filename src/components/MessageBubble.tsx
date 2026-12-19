import { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ImageKey, MessageStatus, Reaction } from '../types/models';
import { mediaSources } from '../data/mediaSources';
import { useAppTheme, type AppTheme } from '../theme/ThemeContext';
import { formatCount } from '../utils/formatTime';
import { hashString } from '../utils/names';

export interface MessageBubbleProps {
  isOutgoing: boolean;
  time: string; // already formatted, e.g. "14:05"
  text?: string; // message text, or the caption of an image
  imageKey?: ImageKey;
  status?: MessageStatus; // outgoing only: 'sent' = one tick, 'read' = two ticks
  senderName?: string; // groups: shown above the text of incoming messages
  senderSeed?: string; // gives each sender a stable name colour
  views?: number; // channel posts
  reactions?: Reaction[]; // channel posts
  isLastInGroup?: boolean; // draws the "tail" corner on the last bubble of a run
  onImagePress?: () => void;
  onReactionPress?: (emoji: string) => void;
  onLongPress?: () => void;
}

/** A single message: incoming (left, white) or outgoing (right, green/accent), Telegram-style. */
export default function MessageBubble({
  isOutgoing,
  time,
  text,
  imageKey,
  status,
  senderName,
  senderSeed,
  views,
  reactions,
  isLastInGroup = true,
  onImagePress,
  onReactionPress,
  onLongPress,
}: MessageBubbleProps) {
  const theme = useAppTheme();
  const { colors } = theme;
  const s = useMemo(() => makeStyles(theme), [theme]);

  const textColor = isOutgoing ? colors.bubbleOutText : colors.bubbleInText;
  const metaColor = isOutgoing ? colors.bubbleOutMeta : colors.bubbleInMeta;
  const nameColor = senderSeed ? colors.avatarColors[hashString(senderSeed) % colors.avatarColors.length] : colors.accent;
  const imageOnly = imageKey !== undefined && !text;

  // Time, views and ticks. Normally it is a flex item after the text (never on top of it);
  // only on a photo without a caption is it drawn as a small dark pill over the photo.
  const meta = (onImage: boolean) => (
    <View style={onImage ? s.metaOnImage : s.meta}>
      {views !== undefined && (
        <>
          <MaterialCommunityIcons name="eye" size={13} color={onImage ? colors.textOnAccent : metaColor} />
          <Text style={[s.metaText, { color: onImage ? colors.textOnAccent : metaColor }]}> {formatCount(views)}  </Text>
        </>
      )}
      <Text style={[s.metaText, { color: onImage ? colors.textOnAccent : metaColor }]}>{time}</Text>
      {isOutgoing && status && (
        <MaterialCommunityIcons
          name={status === 'read' ? 'check-all' : 'check'}
          size={16}
          color={onImage ? colors.textOnAccent : colors.readTicks}
          style={s.ticks}
        />
      )}
    </View>
  );

  return (
    <View style={[s.row, isOutgoing ? s.rowOut : s.rowIn]}>
      <Pressable
        onLongPress={onLongPress}
        style={[
          s.bubble,
          { backgroundColor: isOutgoing ? colors.bubbleOut : colors.bubbleIn },
          isLastInGroup && (isOutgoing ? s.tailOut : s.tailIn),
          imageKey !== undefined && s.bubbleWithImage,
        ]}
      >
        {senderName && !isOutgoing && (
          <Text style={[s.sender, { color: nameColor }, imageKey !== undefined && s.senderOverImage]} numberOfLines={1}>
            {senderName}
          </Text>
        )}

        {imageKey !== undefined && (
          <Pressable onPress={onImagePress} disabled={!onImagePress} accessibilityRole="imagebutton" accessibilityLabel="Open photo">
            <Image source={mediaSources[imageKey]} style={s.image} resizeMode="cover" />
            {imageOnly && meta(true)}
          </Pressable>
        )}

        {text ? (
          // Text and time share one wrapping row: if the time fits after the text it stays on the
          // same line, otherwise it wraps to its own line on the right. They can never overlap.
          <View style={[s.textRow, imageKey !== undefined && s.captionBox]}>
            <Text style={[s.text, { color: textColor }]}>{text}</Text>
            {meta(false)}
          </View>
        ) : null}

        {reactions && reactions.length > 0 && (
          <View style={s.reactions}>
            {reactions.map(r => (
              <Pressable
                key={r.emoji}
                onPress={() => onReactionPress?.(r.emoji)}
                style={[s.reaction, { backgroundColor: r.mine ? colors.accentStrong : colors.inputBackground }]}
                accessibilityRole="button"
                accessibilityLabel={`${r.emoji} ${r.count}`}
              >
                <Text style={s.reactionEmoji}>{r.emoji}</Text>
                <Text style={[s.reactionCount, { color: r.mine ? colors.textOnAccent : colors.text }]}>{r.count}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </Pressable>
    </View>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  const radius = 16;
  return StyleSheet.create({
    row: { flexDirection: 'row', paddingHorizontal: spacing(2), marginVertical: 2 },
    rowIn: { justifyContent: 'flex-start' },
    rowOut: { justifyContent: 'flex-end' },
    bubble: {
      maxWidth: '82%',
      borderRadius: radius,
      paddingHorizontal: spacing(2.5),
      paddingTop: spacing(1.5),
      paddingBottom: spacing(1.5),
      shadowColor: colors.overlay,
      shadowOpacity: 0.15,
      shadowRadius: 1,
      shadowOffset: { width: 0, height: 1 },
      elevation: 1,
    },
    bubbleWithImage: { padding: 3, overflow: 'hidden' },
    tailIn: { borderBottomLeftRadius: 4 },
    tailOut: { borderBottomRightRadius: 4 },
    sender: { fontSize: font('small'), fontWeight: weights.medium, marginBottom: 2 },
    senderOverImage: { paddingHorizontal: spacing(2), paddingTop: spacing(1) },
    image: { width: 240, height: 240, borderRadius: radius - 3 },
    captionBox: { paddingHorizontal: spacing(2), paddingTop: spacing(1.5), paddingBottom: spacing(1) },
    textRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end' },
    text: { flexShrink: 1, fontSize: font('body'), lineHeight: font('body') * 1.35 },
    meta: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 0,
      marginLeft: 'auto', // pushes only the time to the right; the text stays left-aligned
      paddingLeft: spacing(2), // minimum gap between text and time
      marginBottom: -2, // sits on the baseline of the last text line, like Telegram
    },
    metaOnImage: {
      position: 'absolute',
      right: 8,
      bottom: 8,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.serviceBubble,
      borderRadius: 10,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    metaText: { fontSize: font('caption') },
    ticks: { marginLeft: 3 },
    reactions: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing(1.5), gap: spacing(1.5) },
    reaction: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingHorizontal: spacing(2), paddingVertical: 3 },
    reactionEmoji: { fontSize: font('secondary') },
    reactionCount: { marginLeft: 4, fontSize: font('small'), fontWeight: weights.medium },
  });
}
