import { Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '../theme/ThemeContext';

interface HeaderIconButtonProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
  /** Dimmed and not pressable (e.g. "Next" before anything is selected). */
  disabled?: boolean;
}

/** Icon button for the right side of ChatHeader (search, more…). */
export default function HeaderIconButton({ icon, onPress, accessibilityLabel, disabled = false }: HeaderIconButtonProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      android_ripple={{ color: colors.rippleOnAccent, borderless: true, radius: 22 }}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
    >
      <MaterialCommunityIcons name={icon} size={24} color={colors.headerText} style={disabled && styles.disabled} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { padding: 12 },
  disabled: { opacity: 0.4 },
});
