import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';

/** Centred pill between messages: "Today", "Yesterday", a date, or a service notice. */
export default function DateSeparator({ label }: { label: string }) {
  const { colors, font, weights } = useAppTheme();
  return (
    <View style={styles.wrap} accessibilityRole="text">
      <Text
        style={[
          styles.pill,
          { backgroundColor: colors.serviceBubble, color: colors.serviceText, fontSize: font('small'), fontWeight: weights.medium },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginVertical: 8 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
});
