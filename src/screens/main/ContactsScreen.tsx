// Screen 6 — Contacts.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { useChatNavigation } from '../../navigation/chatRoutes';
import { useAppTheme } from '../../theme/ThemeContext';
import ChatHeader from '../../components/ChatHeader';
import ContactList from '../../components/ContactList';
import SearchBar from '../../components/SearchBar';

type Props = NativeStackScreenProps<RootStackParamList, 'Contacts'>;

export default function ContactsScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { openPrivateChatWith } = useChatNavigation();
  const [query, setQuery] = useState('');

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ChatHeader title="Contacts" onBack={() => navigation.goBack()} />
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search contacts" />
      {/* Existing private chat is reused; otherwise START_PRIVATE_CHAT creates exactly one. */}
      <ContactList query={query} onSelect={userId => openPrivateChatWith(userId)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
