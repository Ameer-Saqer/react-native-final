import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '../theme/ThemeContext';

interface FabProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
}

const SIZE = 56; // Material / Telegram Android floating button size
const ICON_SIZE = 24;

/**
 * Round floating action button (the pencil "compose" button on the chat list).
 * Two layers, so Android draws a clean round shadow:
 *  - the outer View owns the circle, the colour and the shadow (it is never made transparent);
 *  - the inner Pressable is clipped to the circle, so the press ripple stays inside it.
 */
export default function Fab({ icon, onPress, accessibilityLabel }: FabProps) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.shadowLayer,
        { backgroundColor: colors.accent, shadowColor: colors.shadow, bottom: 20 + insets.bottom },
      ]}
    >
      <Pressable
        onPress={onPress}
        android_ripple={{ color: colors.rippleOnAccent, borderless: false }}
        style={styles.touchArea}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        <MaterialCommunityIcons name={icon} size={ICON_SIZE} color={colors.textOnAccent} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowLayer: {
    position: 'absolute',
    right: 16,
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    elevation: 6,
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
  },
  touchArea: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
