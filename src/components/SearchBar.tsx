import { StyleSheet, TextInput, Pressable, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '../theme/ThemeContext';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

/** Rounded search field with a clear (×) button. Controlled: the parent owns the text. */
export default function SearchBar({ value, onChangeText, placeholder = 'Search', autoFocus = false }: SearchBarProps) {
  const { colors, font, spacing } = useAppTheme();
  return (
    <View style={[styles.box, { backgroundColor: colors.inputBackground, marginHorizontal: spacing(3), marginVertical: spacing(2) }]}>
      <MaterialCommunityIcons name="magnify" size={22} color={colors.icon} />
      <TextInput
        style={[styles.input, { color: colors.text, fontSize: font('body') }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        autoFocus={autoFocus}
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={placeholder}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
          <MaterialCommunityIcons name="close" size={20} color={colors.icon} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', borderRadius: 22, paddingHorizontal: 12, height: 44 },
  input: { flex: 1, marginLeft: 8, paddingVertical: 0 },
});
