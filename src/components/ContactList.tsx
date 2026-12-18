import { useMemo, type ReactElement } from 'react';
import { SectionList, StyleSheet, Text } from 'react-native';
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
}

/**
 * The A–Z contact list used by both Contacts (screen 6) and New Message (screen 7),
 * so the rows, letters, search and empty state are written once.
 */
export default function ContactList({ query, onSelect, header }: ContactListProps) {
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
        return (
          <ListRow
            left={<Avatar name={fullName(item)} seed={item.id} imageKey={item.photoKey} size={46} />}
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
});
