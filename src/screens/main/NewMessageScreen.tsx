// Screen 7 — New Message (opened by the floating pencil button).
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { useChatNavigation } from '../../navigation/chatRoutes';
import { useAppTheme } from '../../theme/ThemeContext';
import ChatHeader from '../../components/ChatHeader';
import ContactList from '../../components/ContactList';
import ListRow from '../../components/ListRow';
import SearchBar from '../../components/SearchBar';

type Props = NativeStackScreenProps<RootStackParamList, 'NewMessage'>;

export default function NewMessageScreen({ navigation }: Props) {
  const { colors, spacing } = useAppTheme();
  const { openPrivateChatWith } = useChatNavigation();
  const [query, setQuery] = useState('');

  // While searching, only contacts are shown (as in Telegram).
  const actions =
    query.trim() === '' ? (
      <View style={{ paddingBottom: spacing(1) }}>
        <ListRow icon="account-multiple-outline" title="New Group" titleColor="accent" showSeparator={false} onPress={() => navigation.navigate('NewGroupMembers')} />
        <ListRow icon="bullhorn-outline" title="New Channel" titleColor="accent" showSeparator={false} onPress={() => navigation.navigate('NewChannel')} />
      </View>
    ) : undefined;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ChatHeader title="New Message" onBack={() => navigation.goBack()} />
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search contacts" />
      {/* The chat replaces this screen, so back from the chat returns to the Chat List. */}
      <ContactList query={query} onSelect={userId => openPrivateChatWith(userId, { replace: true })} header={actions} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
