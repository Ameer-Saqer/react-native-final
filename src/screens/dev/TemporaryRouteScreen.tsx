// TEMPORARY development screen — NOT one of the 20 assignment screens.
// Every route that belongs to a later phase opens this screen, so no tap is silently ignored
// and the IDs passed by Phase 3 can be checked. Each route switches to its real screen in its phase.
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { markRead } from '../../store/actions';
import { messagePreviewText, selectChatRow, selectChatSubtitle } from '../../store/selectors';
import { useAppTheme } from '../../theme/ThemeContext';
import ChatHeader from '../../components/ChatHeader';

export type TemporaryRouteName = 'PrivateChat' | 'GroupChat' | 'ChannelFeed' | 'NewGroupMembers' | 'NewChannel' | 'Settings';

const PLANNED: Record<TemporaryRouteName, { screen: string; phase: string }> = {
  PrivateChat: { screen: 'Screen 8 · Private Chat', phase: 'Phase 4' },
  GroupChat: { screen: 'Screen 12 · Group Chat', phase: 'Phase 5' },
  ChannelFeed: { screen: 'Screen 16 · Channel Feed', phase: 'Phase 6' },
  NewGroupMembers: { screen: 'Screen 14 · New Group: Select Members', phase: 'Phase 5' },
  NewChannel: { screen: 'Screen 18 · New Channel', phase: 'Phase 6' },
  Settings: { screen: 'Screen 19 · Settings', phase: 'Phase 7' },
};

type Props = NativeStackScreenProps<RootStackParamList, TemporaryRouteName>;

export default function TemporaryRouteScreen({ navigation, route }: Props) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const { colors, font, weights, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();
  const planned = PLANNED[route.name];

  const params = (route.params ?? {}) as { chatId?: string; messageId?: string };
  const chat = params.chatId ? state.chats[params.chatId] : undefined;
  const message = chat && params.messageId ? state.messages[chat.id]?.find(m => m.id === params.messageId) : undefined;
  const row = chat ? selectChatRow(state, chat) : undefined;

  // A conversation counts as read once it is actually opened (not when its row is tapped).
  // The real chat screens in Phases 4–6 will do the same.
  const chatId = chat?.id;
  useEffect(() => {
    if (chatId) dispatch(markRead(chatId));
  }, [chatId, dispatch]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.groupedBackground }]}>
      <ChatHeader
        title={row?.title ?? planned.screen.split(' · ')[1]}
        subtitle={chat ? selectChatSubtitle(state, chat) : undefined}
        avatar={row ? { seed: row.avatarSeed, imageKey: row.avatarImageKey, name: row.title } : undefined}
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={{ padding: spacing(4), paddingBottom: spacing(4) + insets.bottom }}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
          <View style={styles.badgeRow}>
            <MaterialCommunityIcons name="hammer-wrench" size={18} color={colors.danger} />
            <Text style={{ marginLeft: 6, color: colors.danger, fontWeight: weights.bold, fontSize: font('small') }}>
              TEMPORARY DEVELOPMENT ROUTE
            </Text>
          </View>
          <Text style={{ color: colors.text, fontSize: font('body'), marginTop: spacing(2) }}>
            Not an assignment screen. {planned.screen} is built in {planned.phase}.
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary, fontSize: font('small') }]}>Route</Text>
          <Text style={[styles.mono, { color: colors.text }]}>{route.name}</Text>

          <Text style={[styles.label, { color: colors.textSecondary, fontSize: font('small') }]}>Params</Text>
          <Text style={[styles.mono, { color: colors.text }]}>{route.params ? JSON.stringify(route.params) : 'none'}</Text>

          {chat ? (
            <>
              <Text style={[styles.label, { color: colors.textSecondary, fontSize: font('small') }]}>Conversation</Text>
              <Text style={{ color: colors.text }}>
                {row?.title} ({chat.type}) — unread now {chat.unreadCount}
              </Text>
            </>
          ) : params.chatId ? (
            <Text style={{ color: colors.danger, marginTop: spacing(3) }}>Chat {params.chatId} not found in the store.</Text>
          ) : null}

          {message ? (
            <>
              <Text style={[styles.label, { color: colors.textSecondary, fontSize: font('small') }]}>Message to show</Text>
              <Text style={{ color: colors.text }}>“{messagePreviewText(message)}”</Text>
            </>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  card: { borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', padding: 16 },
  badgeRow: { flexDirection: 'row', alignItems: 'center' },
  label: { marginTop: 14, marginBottom: 2 },
  mono: { fontFamily: 'monospace' },
});
