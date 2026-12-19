import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  /** Red confirm button for actions that delete or reset data. */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Telegram-for-Android style dialog (title, text, two text buttons on the right).
 * Built with Modal instead of Alert so it looks the same in light/dark and at every text size.
 */
export default function ConfirmDialog({ visible, title, message, confirmLabel, destructive = false, onConfirm, onCancel }: ConfirmDialogProps) {
  const { colors, font, weights } = useAppTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <View style={[styles.box, { backgroundColor: colors.surface }]} accessibilityRole="alert">
          <Text style={{ color: colors.text, fontSize: font('title'), fontWeight: weights.medium }}>{title}</Text>
          <Text style={{ color: colors.text, fontSize: font('secondary'), lineHeight: font('secondary') * 1.4, marginTop: 12 }}>{message}</Text>
          <View style={styles.buttons}>
            <Pressable onPress={onCancel} style={styles.button} accessibilityRole="button" android_ripple={{ color: colors.separator }}>
              <Text style={{ color: colors.accentText, fontSize: font('secondary'), fontWeight: weights.medium }}>CANCEL</Text>
            </Pressable>
            <Pressable onPress={onConfirm} style={styles.button} accessibilityRole="button" accessibilityLabel={confirmLabel} android_ripple={{ color: colors.separator }}>
              <Text style={{ color: destructive ? colors.danger : colors.accentText, fontSize: font('secondary'), fontWeight: weights.medium }}>
                {confirmLabel.toUpperCase()}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  box: { width: '100%', maxWidth: 360, borderRadius: 12, paddingTop: 22, paddingHorizontal: 24, paddingBottom: 8, elevation: 12 },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16, gap: 4 },
  button: { minHeight: 48, minWidth: 64, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 4 },
});
