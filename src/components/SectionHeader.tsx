import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';

interface SectionHeaderProps {
  title: string;
  /** 'accent' = blue label inside a section (Telegram settings); 'muted' = grey A–Z letter style. */
  variant?: 'accent' | 'muted';
}

/** Label above a group of rows, e.g. "Settings", "Members", or a contacts letter. */
export default function SectionHeader({ title, variant = 'accent' }: SectionHeaderProps) {
  const { colors, font, weights, spacing } = useAppTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: colors.surface, paddingHorizontal: spacing(4), paddingTop: spacing(4) }]}>
      <Text
        style={{
          fontSize: font('secondary'),
          fontWeight: weights.medium,
          color: variant === 'accent' ? colors.accentText : colors.textSecondary,
        }}
        accessibilityRole="header"
      >
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: 8 },
});
