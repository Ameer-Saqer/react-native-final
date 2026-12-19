// Screen 14 — New Group: Select Members.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ID, User } from '../../types/models';
import type { RootStackParamList } from '../../navigation/types';
import { useAppState } from '../../store/AppStore';
import { selectContacts } from '../../store/selectors';
import { useAppTheme } from '../../theme/ThemeContext';
import { toggleMember } from '../../utils/selection';
import ChatHeader from '../../components/ChatHeader';
import ContactList from '../../components/ContactList';
import HeaderIconButton from '../../components/HeaderIconButton';
import SearchBar from '../../components/SearchBar';
import SelectedChips from '../../components/SelectedChips';

type Props = NativeStackScreenProps<RootStackParamList, 'NewGroupMembers'>;

export default function NewGroupMembersScreen({ navigation, route }: Props) {
  const state = useAppState();
  const { colors } = useAppTheme();
  // The selection is separate from the search text, so typing or clearing a search never
  // changes it. This screen stays in the stack under Group Details, so going back keeps it.
  const [selectedIds, setSelectedIds] = useState<ID[]>([]);
  const [query, setQuery] = useState('');

  const contacts = selectContacts(state); // excludes the current user
  const total = contacts.length;
  // Chips in the order the contacts were picked.
  const selectedUsers = selectedIds.map(id => state.users[id]).filter((u): u is User => u !== undefined);

  const next = () => {
    if (selectedIds.length === 0) return;
    navigation.navigate('GroupDetails', { memberIds: selectedIds, draftName: route.params?.draftName });
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ChatHeader
        title="New Group"
        subtitle={selectedIds.length === 0 ? `up to ${total} members` : `${selectedIds.length} of ${total} selected`}
        onBack={() => navigation.goBack()}
        right={<HeaderIconButton icon="arrow-right" accessibilityLabel="Next" onPress={next} disabled={selectedIds.length === 0} />}
      />
      <SelectedChips users={selectedUsers} onRemove={id => setSelectedIds(ids => toggleMember(ids, id))} />
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search contacts" />
      {/* toggleMember adds or removes one ID, so a contact can never be selected twice. */}
      <ContactList query={query} selectedIds={selectedIds} onSelect={id => setSelectedIds(ids => toggleMember(ids, id))} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
