import { useMemo } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme, type AppTheme } from '../theme/ThemeContext';

interface ComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
  /**
   * Adds space for the Android navigation bar / gesture area below the bar.
   * Keep true when the composer is at the bottom of a screen (the normal case);
   * set false when it is placed inside scrolling content.
   */
  avoidBottomInset?: boolean;
}

/**
 * Message input bar (controlled input, like Chapter 1 example 32).
 * Shows a send button when there is text, and a microphone icon when empty, like Telegram.
 */
export default function Composer({ value, onChangeText, onSend, placeholder = 'Message', avoidBottomInset = true }: ComposerProps) {
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const canSend = value.trim().length > 0;

  return (
    <View style={[s.bar, avoidBottomInset && { paddingBottom: theme.spacing(1.5) + insets.bottom }]}>
      <MaterialCommunityIcons name="emoticon-outline" size={26} color={colors.icon} style={s.sideIcon} />
      <TextInput
        style={s.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        multiline
        accessibilityLabel="Message input"
      />
      {canSend ? (
        <Pressable onPress={onSend} hitSlop={8} accessibilityRole="button" accessibilityLabel="Send message">
          <MaterialCommunityIcons name="send" size={26} color={colors.accent} style={s.sideIcon} />
        </Pressable>
      ) : (
        <>
          <MaterialCommunityIcons name="paperclip" size={24} color={colors.icon} style={[s.sideIcon, s.clip]} />
          <MaterialCommunityIcons name="microphone-outline" size={26} color={colors.icon} style={s.sideIcon} />
        </>
      )}
    </View>
  );
}

function makeStyles({ colors, font, spacing }: AppTheme) {
  return StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      backgroundColor: colors.surface,
      paddingHorizontal: spacing(2),
      paddingVertical: spacing(1.5),
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    sideIcon: { padding: spacing(1.5) },
    clip: { transform: [{ rotate: '45deg' }] },
    input: {
      flex: 1,
      maxHeight: 120,
      fontSize: font('body'),
      color: colors.text,
      paddingHorizontal: spacing(1),
      paddingVertical: spacing(2),
    },
  });
}
