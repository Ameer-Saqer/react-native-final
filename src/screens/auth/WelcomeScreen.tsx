// Screen 1 — Welcome.
import { useCallback, useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { setStatusBarStyle } from 'expo-status-bar';
import type { RootStackParamList } from '../../navigation/types';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import PrimaryButton from '../../components/PrimaryButton';
import AuthLayout from './AuthLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

// Official Telegram logo, supplied by the student (assets/brand/telegram-logo.png, 1000×1000 PNG with a
// transparent background, so it reads on light and dark). Shown only as a labelled platform reference:
// it is not this app's icon or branding, and the disclaimer below stays visible. See README → Assets.
const TELEGRAM_LOGO = require('../../../assets/brand/telegram-logo.png');
const LOGO_SIZE = 128;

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
        <Image
          source={TELEGRAM_LOGO}
          style={s.logo}
          resizeMode="contain"
          accessibilityRole="image"
          accessibilityLabel="Telegram logo, shown for reference"
        />
        <Text style={s.logoCaption}>Telegram logo · platform reference</Text>
        <Text style={s.title}>Welcome</Text>
        <Text style={s.intro}>
          A fast and simple way to chat.{'\n'}Private chats, groups and channels in one place.
        </Text>
        <Text style={s.disclaimer}>Unofficial educational prototype · not affiliated with Telegram</Text>
      </View>
    </AuthLayout>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing(6) },
    logo: { width: LOGO_SIZE, height: LOGO_SIZE },
    logoCaption: { marginTop: spacing(2), fontSize: font('caption'), color: colors.textSecondary, textAlign: 'center' },
    title: { marginTop: spacing(6), fontSize: font('large'), fontWeight: weights.bold, color: colors.text },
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
