import { Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '../theme/ThemeContext';

interface HeaderIconButtonProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
}

/** Icon button for the right side of ChatHeader (search, more…). */
export default function HeaderIconButton({ icon, onPress, accessibilityLabel }: HeaderIconButtonProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      android_ripple={{ color: colors.rippleOnAccent, borderless: true, radius: 22 }}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <MaterialCommunityIcons name={icon} size={24} color={colors.headerText} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { padding: 12 },
});
