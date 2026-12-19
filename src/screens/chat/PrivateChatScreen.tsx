// Screen 8 — Private Chat.
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { useAppState } from '../../store/AppStore';
import { selectChatSubtitle } from '../../store/selectors';
import { selectPrivateChatUser } from '../../store/timeline';
import { useAppTheme } from '../../theme/ThemeContext';
import { fullName } from '../../utils/names';
import ChatHeader from '../../components/ChatHeader';
import ConversationView from '../../components/ConversationView';
import NotFound from '../../components/NotFound';

type Props = NativeStackScreenProps<RootStackParamList, 'PrivateChat'>;

export default function PrivateChatScreen({ navigation, route }: Props) {
  const { chatId, messageId } = route.params;
  const state = useAppState();
  const { colors } = useAppTheme();

  const chat = state.chats[chatId];
  const user = selectPrivateChatUser(state, chatId);
  if (!chat || !user) {
    return <NotFound title="Chat not found" message="This conversation does not exist or is not a private chat." onBack={() => navigation.goBack()} />;
  }

  const name = fullName(user);
  return (
    <View style={[styles.screen, { backgroundColor: colors.chatBackground }]}>
      <ChatHeader
        title={name}
        subtitle={selectChatSubtitle(state, chat)}
        avatar={{ seed: chat.id, imageKey: user.photoKey, name }}
        onBack={() => navigation.goBack()}
        onPressTitle={() => navigation.navigate('ContactProfile', { chatId })}
      />
      {/* Sending, mark-as-read, search jump, empty state and keyboard handling live in ConversationView. */}
      <ConversationView
        chatId={chatId}
        messageId={messageId}
        emptyTitle="No messages here yet…"
        emptyText={`Send a message to start the conversation with ${user.firstName}.`}
        onImagePress={id => navigation.navigate('MediaViewer', { chatId, messageId: id })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
