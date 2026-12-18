// Screen 3 — Verification Code.
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { countries } from '../../data/countries';
import { useAppDispatch } from '../../store/AppStore';
import { signIn } from '../../store/actions';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import { DEMO_VERIFICATION_CODE, formatPhoneNumber, isCorrectDemoCode, VERIFICATION_CODE_LENGTH } from '../../utils/phone';
import ChatHeader from '../../components/ChatHeader';
import CodeInput from '../../components/CodeInput';
import AuthLayout from './AuthLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'VerificationCode'>;

export default function VerificationCodeScreen({ navigation, route }: Props) {
  const theme = useAppTheme();
  const { colors } = theme;
  const s = useMemo(() => makeStyles(theme), [theme]);
  const dispatch = useAppDispatch();

  // Params carry only the country code and the typed digits; the dial code comes from the data file.
  const { countryCode, number } = route.params;
  const dialCode = countries.find(c => c.code === countryCode)?.dialCode ?? '';
  const fullNumber = formatPhoneNumber(dialCode, number);

  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const handleChange = (next: string) => {
    if (error) setError(false); // typing again clears the error
    setCode(next);
    if (next.length < VERIFICATION_CODE_LENGTH) return;
    if (isCorrectDemoCode(next)) {
      // Signing in swaps the whole auth stack for the signed-in stack (see App.tsx),
      // so the Android back button cannot return to these screens afterwards.
      dispatch(signIn(fullNumber));
    } else {
      setError(true);
      setCode(''); // empty boxes, ready for another try
    }
  };

  const editNumber = () => navigation.goBack(); // Phone Number keeps the country and digits

  return (
    <AuthLayout header={<ChatHeader title="Verification" onBack={editNumber} />}>
      <Text style={s.title}>Check your messages</Text>
      <Text style={s.lead}>We've sent a code to</Text>
      <Text style={s.phone}>{fullNumber}</Text>

      <CodeInput value={code} onChange={handleChange} length={VERIFICATION_CODE_LENGTH} error={error} />

      <Text style={[s.status, { color: error ? colors.danger : colors.textSecondary }]} accessibilityLiveRegion="polite">
        {error ? 'Invalid code. Please try again.' : `Demo code: ${DEMO_VERIFICATION_CODE}`}
      </Text>

      <Pressable onPress={editNumber} hitSlop={8} style={s.link} accessibilityRole="button">
        <Text style={[s.linkText, { color: colors.link }]}>Wrong number? Edit it</Text>
      </Pressable>
    </AuthLayout>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    title: { fontSize: font('header'), fontWeight: weights.bold, color: colors.text, textAlign: 'center' },
    lead: { marginTop: spacing(3), fontSize: font('secondary'), color: colors.textSecondary, textAlign: 'center' },
    phone: {
      marginTop: spacing(1),
      marginBottom: spacing(8),
      fontSize: font('body'),
      fontWeight: weights.medium,
      color: colors.text,
      textAlign: 'center',
    },
    status: { marginTop: spacing(5), fontSize: font('small'), textAlign: 'center' },
    link: { alignSelf: 'center', marginTop: spacing(6), paddingVertical: spacing(2) },
    linkText: { fontSize: font('secondary'), fontWeight: weights.medium },
  });
}
