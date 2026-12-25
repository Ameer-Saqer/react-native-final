import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardVisible } from '../../hooks/useKeyboardVisible';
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
 * Fixed header, flexible content, footer below it. Android already shrinks the window when the
 * keyboard opens, which lifts the footer, so no keyboard padding is added there: adding it counts
 * the keyboard twice and squeezes the content. iOS does not resize, so it needs KeyboardAvoidingView.
 * The safe-area insets keep content clear of the status bar and the system navigation bar.
 */
export default function AuthLayout({ header, children, footer }: AuthLayoutProps) {
  const { colors, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();
  // On Android the open keyboard already covers the navigation bar: no extra gap above it.
  const footerInset = Platform.OS === 'android' && keyboardVisible ? 0 : insets.bottom;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {header ?? <View style={{ height: insets.top }} />}
      <KeyboardAvoidingView style={styles.flex} behavior="padding" enabled={Platform.OS === 'ios'}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.content, { paddingHorizontal: spacing(6), paddingTop: spacing(6) }]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
        {footer ? (
          <View style={{ paddingHorizontal: spacing(6), paddingTop: spacing(3), paddingBottom: spacing(4) + footerInset }}>{footer}</View>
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
