import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ChatType, ImageKey, MessageStatus } from '../types/models';
import { useAppTheme, type AppTheme } from '../theme/ThemeContext';
import Avatar from './Avatar';

export interface ChatListItemProps {
  title: string;
  avatarSeed: string;
  avatarImageKey?: ImageKey;
  online?: boolean;
  chatType: ChatType;
  preview: string; // last message text (or "Photo")
  senderPrefix?: string; // "You" or a member's first name in groups
  time: string; // already formatted, e.g. "14:05"
  unreadCount: number;
  pinned: boolean;
  muted: boolean;
  outgoingStatus?: MessageStatus; // ticks when the last message is mine
  onPress: () => void;
  onLongPress?: () => void;
}

/** One row of the chat list: avatar, name, preview, time, badges. */
export default function ChatListItem(props: ChatListItemProps) {
  const theme = useAppTheme();
  const { colors } = theme;
  const s = useMemo(() => makeStyles(theme), [theme]);
  const typeIcon = props.chatType === 'group' ? 'account-multiple' : props.chatType === 'channel' ? 'bullhorn' : null;

  return (
    <Pressable
      onPress={props.onPress}
      onLongPress={props.onLongPress}
      android_ripple={{ color: colors.separator }}
      style={({ pressed }) => [s.row, pressed && { backgroundColor: colors.inputBackground }]}
      accessibilityRole="button"
      accessibilityLabel={`${props.title}, ${props.preview}`}
    >
      <Avatar name={props.title} seed={props.avatarSeed} imageKey={props.avatarImageKey} online={props.online} />

      <View style={s.body}>
        <View style={s.line}>
          {typeIcon && <MaterialCommunityIcons name={typeIcon} size={16} color={colors.text} style={s.typeIcon} />}
          <Text style={s.title} numberOfLines={1}>
            {props.title}
          </Text>
          {props.muted && <MaterialCommunityIcons name="volume-off" size={15} color={colors.icon} style={s.muteIcon} />}
          <View style={s.meta}>
            {props.outgoingStatus && (
              <MaterialCommunityIcons
                name={props.outgoingStatus === 'read' ? 'check-all' : 'check'}
                size={17}
                color={colors.readTicks}
                style={s.ticks}
              />
            )}
            <Text style={s.time}>{props.time}</Text>
          </View>
        </View>

        <View style={s.line}>
          <Text style={s.preview} numberOfLines={1}>
            {props.senderPrefix ? <Text style={s.sender}>{props.senderPrefix}: </Text> : null}
            {props.preview}
          </Text>
          {props.unreadCount > 0 ? (
            <View style={[s.badge, { backgroundColor: props.muted ? colors.mutedBadge : colors.unreadBadge }]}>
              <Text style={s.badgeText}>{props.unreadCount}</Text>
            </View>
          ) : props.pinned ? (
            <MaterialCommunityIcons name="pin" size={18} color={colors.icon} style={s.pin} />
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(3), paddingVertical: spacing(2), backgroundColor: colors.background },
    body: { flex: 1, marginLeft: spacing(3), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator, paddingBottom: spacing(2), paddingTop: 2 },
    line: { flexDirection: 'row', alignItems: 'center', marginBottom: 3 },
    typeIcon: { marginRight: 4 },
    title: { flexShrink: 1, fontSize: font('title'), fontWeight: weights.medium, color: colors.text },
    muteIcon: { marginLeft: 4 },
    meta: { flexDirection: 'row', alignItems: 'center', marginLeft: 'auto', paddingLeft: spacing(2) },
    ticks: { marginRight: 3 },
    time: { fontSize: font('caption') + 1, color: colors.textSecondary },
    preview: { flex: 1, fontSize: font('secondary'), color: colors.textSecondary },
    sender: { color: colors.text },
    badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', marginLeft: spacing(2) },
    badgeText: { color: colors.textOnAccent, fontSize: font('caption'), fontWeight: weights.bold },
    pin: { marginLeft: spacing(2), transform: [{ rotate: '45deg' }] },
  });
}
