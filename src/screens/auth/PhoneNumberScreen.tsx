// Screen 2 — Phone Number.
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../navigation/types';
import { countries, DEFAULT_COUNTRY_CODE, type Country } from '../../data/countries';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import { digitsOnly, isValidPhoneNumber, PHONE_MAX_DIGITS, PHONE_MIN_DIGITS } from '../../utils/phone';
import ChatHeader from '../../components/ChatHeader';
import CountryPicker from '../../components/CountryPicker';
import PrimaryButton from '../../components/PrimaryButton';
import AuthLayout from './AuthLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'PhoneNumber'>;

const defaultCountry = (): Country => countries.find(c => c.code === DEFAULT_COUNTRY_CODE) ?? countries[0];

export default function PhoneNumberScreen({ navigation }: Props) {
  const theme = useAppTheme();
  const { colors } = theme;
  const s = useMemo(() => makeStyles(theme), [theme]);

  // This screen stays in the stack under Verification Code, so this state is still here
  // when the user comes back with "Wrong number?" or the back button.
  const [country, setCountry] = useState<Country>(defaultCountry);
  const [number, setNumber] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [focused, setFocused] = useState(false);

  const valid = isValidPhoneNumber(number);
  const showHint = number.length > 0 && !valid;

  const next = () => {
    if (!valid) return;
    navigation.navigate('VerificationCode', { countryCode: country.code, number });
  };

  return (
    <AuthLayout
      header={<ChatHeader title="Your phone number" onBack={() => navigation.goBack()} />}
      footer={<PrimaryButton title="Continue" onPress={next} disabled={!valid} />}
    >
      <Text style={s.lead}>Please confirm your country code and enter your phone number.</Text>

      <Pressable
        onPress={() => setPickerOpen(true)}
        android_ripple={{ color: colors.separator }}
        style={[s.countryRow, { borderBottomColor: colors.separator }]}
        accessibilityRole="button"
        accessibilityLabel={`Country: ${country.name}. Change country`}
      >
        <Text style={s.flag}>{country.flag}</Text>
        <Text style={s.countryName} numberOfLines={1}>
          {country.name}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={22} color={colors.icon} />
      </Pressable>

      <View style={[s.numberRow, { borderBottomColor: focused ? colors.accent : colors.separator }]}>
        <Pressable onPress={() => setPickerOpen(true)} hitSlop={6} accessibilityLabel={`Country code ${country.dialCode}`}>
          <Text style={s.dialCode}>{country.dialCode}</Text>
        </Pressable>
        <View style={[s.divider, { backgroundColor: colors.separator }]} />
        <TextInput
          value={number}
          onChangeText={text => setNumber(digitsOnly(text))}
          placeholder="Phone number"
          placeholderTextColor={colors.textSecondary}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          maxLength={PHONE_MAX_DIGITS + 1}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={next}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={s.input}
          accessibilityLabel="Phone number"
        />
      </View>

      <Text style={[s.hint, { color: showHint ? colors.danger : colors.textSecondary }]}>
        {showHint
          ? `Enter ${PHONE_MIN_DIGITS}–${PHONE_MAX_DIGITS} digits after the country code.`
          : 'Demo app: no SMS is sent and no account is created.'}
      </Text>

      <CountryPicker
        visible={pickerOpen}
        countries={countries}
        selectedCode={country.code}
        onSelect={c => {
          setCountry(c);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </AuthLayout>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    lead: { fontSize: font('secondary'), lineHeight: font('secondary') * 1.4, color: colors.textSecondary, marginBottom: spacing(6) },
    countryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 52,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    flag: { fontSize: font('header'), marginRight: spacing(3) },
    countryName: { flex: 1, fontSize: font('body'), color: colors.text },
    numberRow: { flexDirection: 'row', alignItems: 'center', minHeight: 52, borderBottomWidth: 2, marginTop: spacing(2) },
    dialCode: { fontSize: font('body'), color: colors.text, fontWeight: weights.medium, minWidth: 48 },
    divider: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch', marginVertical: 12, marginHorizontal: spacing(3) },
    input: { flex: 1, minWidth: 0, fontSize: font('body'), color: colors.text, paddingVertical: spacing(3) }, // minWidth 0: may shrink in the row at 130%
    hint: { marginTop: spacing(3), fontSize: font('small'), lineHeight: font('small') * 1.4 },
  });
}
