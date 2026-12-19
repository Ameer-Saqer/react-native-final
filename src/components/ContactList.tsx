import { useMemo, type ReactElement } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ID } from '../types/models';
import { useAppState } from '../store/AppStore';
import { selectContactSections, selectUserStatusText } from '../store/selectors';
import { useAppTheme } from '../theme/ThemeContext';
import { fullName } from '../utils/names';
import Avatar from './Avatar';
import ListRow from './ListRow';
import SectionHeader from './SectionHeader';

interface ContactListProps {
  query: string;
  onSelect: (userId: ID) => void;
  /** Rows above the contacts (New Message puts New Group / New Channel here). */
  header?: ReactElement;
  /** Selection mode (New Group): these contacts show a check mark. Omit for normal lists. */
  selectedIds?: readonly ID[];
}

/**
 * The A–Z contact list used by both Contacts (screen 6) and New Message (screen 7),
 * so the rows, letters, search and empty state are written once.
 */
export default function ContactList({ query, onSelect, header, selectedIds }: ContactListProps) {
  const state = useAppState();
  const { colors, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();
  const sections = useMemo(() => selectContactSections(state, query), [state, query]);
  const now = Date.now();

  return (
    <SectionList
      sections={sections}
      keyExtractor={user => user.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={header}
      contentContainerStyle={{ paddingBottom: spacing(4) + insets.bottom }}
      renderSectionHeader={({ section }) => <SectionHeader title={section.title} variant="muted" />}
      renderItem={({ item }) => {
        const status = selectUserStatusText(item, now);
        const selected = selectedIds?.includes(item.id) ?? false;
        return (
          <ListRow
            left={
              <View>
                <Avatar name={fullName(item)} seed={item.id} imageKey={item.photoKey} size={46} />
                {selected ? (
                  // Telegram-style check badge on the avatar of a selected contact.
                  <View style={[styles.check, { backgroundColor: colors.accent, borderColor: colors.surface }]}>
                    <MaterialCommunityIcons name="check" size={13} color={colors.textOnAccent} />
                  </View>
                ) : null}
              </View>
            }
            title={fullName(item)}
            subtitle={status}
            subtitleColor={item.status === 'online' ? 'accent' : 'normal'}
            showSeparator={false}
            onPress={() => onSelect(item.id)}
          />
        );
      }}
      ListEmptyComponent={
        <Text style={[styles.empty, { color: colors.textSecondary }]}>
          {query.trim() === '' ? 'No contacts yet' : `No contacts match “${query.trim()}”`}
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  empty: { textAlign: 'center', marginTop: 32, paddingHorizontal: 24 },
  check: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
