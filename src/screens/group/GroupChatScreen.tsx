// Screen 12 — Group Chat.
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ID } from '../../types/models';
import type { RootStackParamList } from '../../navigation/types';
import { useAppState } from '../../store/AppStore';
import { isGroup, selectChatSubtitle } from '../../store/selectors';
import { useAppTheme } from '../../theme/ThemeContext';
import { fullName } from '../../utils/names';
import ChatHeader from '../../components/ChatHeader';
import ConversationView from '../../components/ConversationView';
import NotFound from '../../components/NotFound';

type Props = NativeStackScreenProps<RootStackParamList, 'GroupChat'>;

export default function GroupChatScreen({ navigation, route }: Props) {
  const { chatId, messageId } = route.params;
  const state = useAppState();
  const { colors } = useAppTheme();
  const chat = state.chats[chatId];

  // Sender name and photo come from the users in the store (not copied into messages).
  const users = state.users;
  const sender = useCallback((senderId: ID) => {
    const user = users[senderId];
    return user ? { name: fullName(user), imageKey: user.photoKey } : { name: 'Deleted Account' };
  }, [users]);

  if (!isGroup(chat)) {
    return <NotFound title="Group not found" message="This group does not exist." onBack={() => navigation.goBack()} />;
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.chatBackground }]}>
      <ChatHeader
        title={chat.title}
        subtitle={selectChatSubtitle(state, chat)} // "6 members, 2 online"
        avatar={{ seed: chat.id, imageKey: chat.photoKey, name: chat.title }}
        onBack={() => navigation.goBack()}
        onPressTitle={() => navigation.navigate('GroupInfo', { chatId })}
      />
      <ConversationView
        chatId={chatId}
        messageId={messageId}
        emptyTitle="No messages here yet…"
        emptyText="Say hello to the group!"
        sender={sender}
        onImagePress={id => navigation.navigate('MediaViewer', { chatId, messageId: id })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
