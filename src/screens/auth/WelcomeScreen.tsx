// Screen 1 — Welcome.
import { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { setStatusBarStyle } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../navigation/types';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import PrimaryButton from '../../components/PrimaryButton';
import AuthLayout from './AuthLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export default function WelcomeScreen({ navigation }: Props) {
  const theme = useAppTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);

  // This is the only screen without the coloured top bar, so on the light theme the status bar
  // icons must be dark to stay visible. Other screens keep the app default ("light").
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(theme.mode === 'dark' ? 'light' : 'dark');
      return () => setStatusBarStyle('light');
    }, [theme.mode]),
  );

  return (
    <AuthLayout footer={<PrimaryButton title="Start Messaging" onPress={() => navigation.navigate('PhoneNumber')} />}>
      <View style={s.center}>
        <PaperPlaneIllustration />
        <Text style={s.title}>Welcome</Text>
        <Text style={s.intro}>
          A fast and simple way to chat.{'\n'}Private chats, groups and channels in one place.
        </Text>
        <Text style={s.disclaimer}>Unofficial educational prototype · not affiliated with Telegram</Text>
      </View>
    </AuthLayout>
  );
}

/**
 * Original illustration drawn from plain Views and a generic "send" glyph:
 * a paper plane in an accent circle, with two small chat bubbles beside it.
 * It is not the Telegram logo; colours follow the current accent and theme.
 */
function PaperPlaneIllustration() {
  const { colors } = useAppTheme();
  return (
    <View style={illustration.frame} accessibilityRole="image" accessibilityLabel="Paper plane illustration">
      <View style={[illustration.halo, { backgroundColor: colors.accent, opacity: 0.12 }]} />
      <View style={[illustration.circle, { backgroundColor: colors.accent }]}>
        <MaterialCommunityIcons name="send" size={64} color={colors.textOnAccent} style={illustration.plane} />
      </View>
      <View style={[illustration.bubble, illustration.bubbleLeft, { backgroundColor: colors.bubbleIn, borderColor: colors.separator }]}>
        <View style={[illustration.line, { backgroundColor: colors.textSecondary, width: 26 }]} />
        <View style={[illustration.line, { backgroundColor: colors.textSecondary, width: 16 }]} />
      </View>
      <View style={[illustration.bubble, illustration.bubbleRight, { backgroundColor: colors.bubbleOut, borderColor: colors.separator }]}>
        <View style={[illustration.line, { backgroundColor: colors.accent, width: 22 }]} />
      </View>
    </View>
  );
}

const illustration = StyleSheet.create({
  frame: { width: 200, height: 170, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 160, height: 160, borderRadius: 80 },
  circle: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center' },
  // The glyph points right; tilting it up makes it look like it is taking off.
  plane: { transform: [{ rotate: '-25deg' }], marginLeft: 6, marginTop: -4 },
  bubble: { position: 'absolute', borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 10, paddingVertical: 8, gap: 5 },
  bubbleLeft: { left: 0, top: 18, borderBottomLeftRadius: 3 },
  bubbleRight: { right: 4, bottom: 16, borderBottomRightRadius: 3 },
  line: { height: 4, borderRadius: 2, opacity: 0.8 },
});

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing(6) },
    title: { marginTop: spacing(8), fontSize: font('large'), fontWeight: weights.bold, color: colors.text },
    intro: {
      marginTop: spacing(3),
      fontSize: font('secondary'),
      lineHeight: font('secondary') * 1.45,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    disclaimer: { marginTop: spacing(6), fontSize: font('small'), color: colors.textSecondary, textAlign: 'center' },
  });
}
