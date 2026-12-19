import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { User } from '../types/models';
import { useAppTheme } from '../theme/ThemeContext';
import { fullName } from '../utils/names';
import Avatar from './Avatar';

interface SelectedChipsProps {
  users: User[];
  onRemove: (userId: string) => void;
}

/**
 * Removable chips for the selected members (New Group). They wrap onto new lines; after
 * three lines the box scrolls, so many selections never push the contact list off screen.
 */
export default function SelectedChips({ users, onRemove }: SelectedChipsProps) {
  const { colors, font, spacing } = useAppTheme();
  if (users.length === 0) return null;
  return (
    <ScrollView style={[styles.box, { borderBottomColor: colors.separator }]} contentContainerStyle={[styles.wrap, { padding: spacing(2) }]} keyboardShouldPersistTaps="handled">
      {users.map(user => (
        <Pressable
          key={user.id}
          onPress={() => onRemove(user.id)}
          style={[styles.chip, { backgroundColor: colors.inputBackground }]}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${fullName(user)}`}
        >
          <Avatar name={fullName(user)} seed={user.id} imageKey={user.photoKey} size={28} />
          <Text style={[styles.name, { color: colors.text, fontSize: font('small') }]} numberOfLines={1}>
            {user.firstName}
          </Text>
          <MaterialCommunityIcons name="close" size={16} color={colors.icon} style={styles.close} />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flexShrink 0: the contact list below must not squeeze the chips (Phase 7 fix); maxHeight still scrolls.
  box: { maxHeight: 132, flexGrow: 0, flexShrink: 0, borderBottomWidth: StyleSheet.hairlineWidth },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingRight: 8, maxWidth: 180 },
  name: { marginLeft: 6, flexShrink: 1 },
  close: { marginLeft: 4 },
});
