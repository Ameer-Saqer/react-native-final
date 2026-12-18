// Screen 4 — Chat List (main screen after sign-in).
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { useChatNavigation } from '../../navigation/chatRoutes';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { setAppearance } from '../../store/actions';
import { selectChatList, selectChatRow, selectCurrentUser } from '../../store/selectors';
import { useAppTheme } from '../../theme/ThemeContext';
import { fullName } from '../../utils/names';
import ChatHeader from '../../components/ChatHeader';
import ChatListItem from '../../components/ChatListItem';
import Fab from '../../components/Fab';
import HeaderIconButton from '../../components/HeaderIconButton';
import SideMenu, { type SideMenuItem } from '../../components/SideMenu';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatList'>;

// Space kept free under the last row so the floating pencil button never covers it.
const FAB_CLEARANCE = 96;

export default function ChatListScreen({ navigation }: Props) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { openChat } = useChatNavigation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Pinned first, then newest activity first (selectChatList). Rows are derived, not stored.
  const rows = useMemo(() => {
    const now = Date.now();
    return selectChatList(state).map(chat => selectChatRow(state, chat, now));
  }, [state]);

  const me = selectCurrentUser(state);

  // Telegram's drawer order. Each item opens its screen after the drawer has closed (SideMenu).
  const menuItems: SideMenuItem[] = [
    { key: 'group', label: 'New Group', icon: 'account-multiple-outline', onPress: () => navigation.navigate('NewGroupMembers') },
    { key: 'contacts', label: 'Contacts', icon: 'account-outline', onPress: () => navigation.navigate('Contacts') },
    { key: 'channel', label: 'New Channel', icon: 'bullhorn-outline', onPress: () => navigation.navigate('NewChannel') },
    { key: 'settings', label: 'Settings', icon: 'cog-outline', onPress: () => navigation.navigate('Settings') },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ChatHeader
        title="Telegram"
        backIcon="menu"
        onBack={() => setMenuOpen(true)}
        right={<HeaderIconButton icon="magnify" accessibilityLabel="Search" onPress={() => navigation.navigate('GlobalSearch')} />}
      />

      <FlatList
        data={rows}
        keyExtractor={row => row.chatId}
        contentContainerStyle={{ paddingBottom: FAB_CLEARANCE + insets.bottom }}
        renderItem={({ item }) => (
          <ChatListItem
            title={item.title}
            avatarSeed={item.avatarSeed}
            avatarImageKey={item.avatarImageKey}
            online={item.online}
            chatType={item.chatType}
            preview={item.preview}
            senderPrefix={item.senderPrefix}
            time={item.time}
            unreadCount={item.unreadCount}
            pinned={item.pinned}
            muted={item.muted}
            outgoingStatus={item.outgoingStatus}
            // Unread counts are cleared by the chat screen itself when it is actually opened.
            onPress={() => openChat({ id: item.chatId, type: item.chatType })}
          />
        )}
      />

      <Fab icon="pencil" accessibilityLabel="New message" onPress={() => navigation.navigate('NewMessage')} />

      <SideMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={{ name: fullName(me), phone: me.phone, seed: me.id, imageKey: me.photoKey }}
        items={menuItems}
        onToggleTheme={() => dispatch(setAppearance({ theme: theme.mode === 'dark' ? 'light' : 'dark' }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
