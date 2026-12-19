import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';

export const QUICK_REACTIONS = ['👍', '❤️', '🔥', '🎉', '😂', '😮'] as const;

interface ReactionPickerProps {
  visible: boolean;
  /** Emoji I already reacted with on this post (shown selected). */
  selected?: string;
  onPick: (emoji: string) => void;
  onClose: () => void;
}

/**
 * Small Telegram-style row of quick reactions, opened by a long press on a channel post.
 * Picking the emoji you already chose removes it (same TOGGLE_REACTION rule as the chips).
 */
export default function ReactionPicker({ visible, selected, onPick, onClose }: ReactionPickerProps) {
  const { colors } = useAppTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close reactions">
        <View style={[styles.bar, { backgroundColor: colors.surface }]}>
          {QUICK_REACTIONS.map(emoji => {
            const isMine = emoji === selected;
            return (
              <Pressable
                key={emoji}
                onPress={() => onPick(emoji)}
                style={[styles.option, isMine && { backgroundColor: colors.accent + '33' }]}
                accessibilityRole="button"
                accessibilityLabel={`React ${emoji}`}
                accessibilityState={{ selected: isMine }}
              >
                <Text style={styles.emoji}>{emoji}</Text>
              </Pressable>
            );
          })}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  bar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', borderRadius: 28, padding: 6, elevation: 8 },
  option: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 28 },
});
