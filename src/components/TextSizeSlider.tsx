import { useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';
import { clampTextScale, TEXT_SCALE_MAX, TEXT_SCALE_MIN, TEXT_SCALE_STEP } from '../theme/typography';

interface TextSizeSliderProps {
  value: number; // the store's textScale, e.g. 1 = 100%
  onChange: (value: number) => void;
}

const THUMB = 24;
const STEPS = Math.round((TEXT_SCALE_MAX - TEXT_SCALE_MIN) / TEXT_SCALE_STEP); // 9 steps: 85% … 130%

/**
 * Telegram-style "A ——●—— A" slider for the message text size.
 * Built with PanResponder (no extra package). Tap or drag anywhere on the track; it snaps to
 * 5% steps. Screen readers get an "adjustable" control with increase/decrease actions.
 */
export default function TextSizeSlider({ value, onChange }: TextSizeSliderProps) {
  const { colors } = useAppTheme();
  const [width, setWidth] = useState(0);
  const widthRef = useRef(0);
  const startX = useRef(0); // finger position inside the track when the touch began

  const ratio = (value - TEXT_SCALE_MIN) / (TEXT_SCALE_MAX - TEXT_SCALE_MIN);

  // Latest value/onChange for the gesture handlers (created once).
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };

  // x = position inside the track (0 … width). The rail runs between the thumb's two half-widths.
  const setFromX = (x: number) => {
    const usable = Math.max(1, widthRef.current - THUMB);
    const r = Math.min(1, Math.max(0, (x - THUMB / 2) / usable));
    const next = clampTextScale(TEXT_SCALE_MIN + r * (TEXT_SCALE_MAX - TEXT_SCALE_MIN));
    if (next !== latest.current.value) latest.current.onChange(next); // only when it moves a step
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false, // keep the gesture while dragging inside a ScrollView
      // The track's children ignore touches, so locationX is measured from the track itself.
      onPanResponderGrant: e => {
        startX.current = e.nativeEvent.locationX;
        setFromX(startX.current);
      },
      onPanResponderMove: (_e, g) => setFromX(startX.current + g.dx),
    }),
  ).current;

  const step = (delta: number) => onChange(clampTextScale(value + delta * TEXT_SCALE_STEP));
  const percent = `${Math.round(value * 100)}%`;

  return (
    <View style={styles.row}>
      <Text style={[styles.small, { color: colors.textSecondary }]} accessibilityElementsHidden importantForAccessibility="no">
        A
      </Text>
      <View
        style={styles.touchArea}
        onLayout={e => {
          widthRef.current = e.nativeEvent.layout.width;
          setWidth(e.nativeEvent.layout.width);
        }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Message text size"
        accessibilityValue={{ min: Math.round(TEXT_SCALE_MIN * 100), max: Math.round(TEXT_SCALE_MAX * 100), now: Math.round(value * 100), text: percent }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        {...pan.panHandlers}
      >
        <View pointerEvents="none" style={[styles.rail, { backgroundColor: colors.separator, left: THUMB / 2, right: THUMB / 2 }]} />
        <View pointerEvents="none" style={[styles.rail, { backgroundColor: colors.accent, left: THUMB / 2, width: Math.max(0, (width - THUMB) * ratio) }]} />
        {/* Step dots, like Telegram's slider. */}
        {Array.from({ length: STEPS + 1 }, (_, i) => (
          <View
            key={i}
            pointerEvents="none"
            style={[styles.dot, { left: THUMB / 2 + ((width - THUMB) * i) / STEPS - 2, backgroundColor: i / STEPS <= ratio ? colors.accent : colors.separator }]}
          />
        ))}
        <View pointerEvents="none" style={[styles.thumb, { left: (width - THUMB) * ratio, backgroundColor: colors.accent, borderColor: colors.surface }]} />
      </View>
      <Text style={[styles.large, { color: colors.textSecondary }]} accessibilityElementsHidden importantForAccessibility="no">
        A
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  small: { fontSize: 13, width: 20, textAlign: 'center' },
  large: { fontSize: 22, width: 24, textAlign: 'center' },
  touchArea: { flex: 1, height: 48, justifyContent: 'center', marginHorizontal: 8 }, // 48 dp touch target
  rail: { position: 'absolute', height: 3, borderRadius: 2, top: 22.5 },
  dot: { position: 'absolute', width: 4, height: 4, borderRadius: 2, top: 22 },
  thumb: { position: 'absolute', width: THUMB, height: THUMB, borderRadius: THUMB / 2, top: 12, borderWidth: 3, elevation: 2 },
});
