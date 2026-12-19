import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme, type AppTheme } from '../theme/ThemeContext';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}

/**
 * Full-width accent button (Start Messaging, Continue).
 * Same two-layer shape as the Fab: the outer View draws the rounded colour,
 * the inner Pressable is clipped so the Android ripple stays inside the corners.
 */
export default function PrimaryButton({ title, onPress, disabled = false }: PrimaryButtonProps) {
  const theme = useAppTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const { colors } = theme;

  return (
    <View style={[s.shape, { backgroundColor: disabled ? colors.mutedBadge : colors.accentStrong }]}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        android_ripple={{ color: colors.rippleOnAccent, borderless: false }}
        style={s.pressable}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled }}
      >
        <Text style={s.title}>{title}</Text>
      </Pressable>
    </View>
  );
}

function makeStyles({ colors, font, weights }: AppTheme) {
  return StyleSheet.create({
    shape: { borderRadius: 10, overflow: 'hidden' },
    pressable: { minHeight: 50, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
    title: { color: colors.textOnAccent, fontSize: font('title'), fontWeight: weights.medium },
  });
}
