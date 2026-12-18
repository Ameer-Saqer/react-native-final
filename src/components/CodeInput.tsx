import { useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';

interface CodeInputProps {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  error?: boolean; // red boxes after a wrong code
  autoFocus?: boolean;
}

/**
 * Verification code boxes. One hidden TextInput holds the real value (controlled by the parent);
 * the boxes only display its characters. Tapping the boxes focuses the hidden input.
 */
export default function CodeInput({ value, onChange, length = 5, error = false, autoFocus = true }: CodeInputProps) {
  const { colors, font, weights } = useAppTheme();
  const inputRef = useRef<TextInputInstance>(null);

  const handleChange = (text: string) => onChange(text.replace(/\D/g, '').slice(0, length));

  return (
    <Pressable onPress={() => inputRef.current?.focus()} style={styles.row} accessibilityLabel="Verification code">
      {Array.from({ length }, (_, i) => {
        const isActive = i === value.length;
        const borderColor = error ? colors.danger : isActive ? colors.accent : colors.separator;
        return (
          <View key={i} style={[styles.box, { borderColor, backgroundColor: colors.surface }]}>
            <Text style={{ fontSize: font('large'), fontWeight: weights.medium, color: colors.text }}>{value[i] ?? ''}</Text>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        autoFocus={autoFocus}
        caretHidden
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  box: { width: 46, height: 56, borderWidth: 2, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
