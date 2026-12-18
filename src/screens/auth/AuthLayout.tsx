import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../theme/ThemeContext';

interface AuthLayoutProps {
  /** Optional top bar (ChatHeader with a back arrow). */
  header?: ReactNode;
  children: ReactNode;
  /** Pinned under the content (the main button); it rises above the keyboard. */
  footer?: ReactNode;
}

/**
 * Shared frame for the three sign-in screens.
 * Expo SDK 58 draws edge-to-edge on Android, so the window does not shrink when the keyboard
 * opens. KeyboardAvoidingView with "padding" lifts the footer above the keyboard instead, and the
 * safe-area insets keep content clear of the status bar and the system navigation bar.
 */
export default function AuthLayout({ header, children, footer }: AuthLayoutProps) {
  const { colors, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {header ?? <View style={{ height: insets.top }} />}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.content, { paddingHorizontal: spacing(6), paddingTop: spacing(6) }]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
        {footer ? (
          <View style={{ paddingHorizontal: spacing(6), paddingTop: spacing(3), paddingBottom: spacing(4) + insets.bottom }}>{footer}</View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { flexGrow: 1 },
});
