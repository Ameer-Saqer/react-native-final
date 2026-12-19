// Screen 19 — Settings (opened from the Chat List drawer).
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { resetDemo } from '../../store/actions';
import { createInitialState } from '../../store/initialState';
import { clearSavedState } from '../../store/storage';
import { selectCurrentUser, selectUserStatusText } from '../../store/selectors';
import { ACCENT_LABELS } from '../../theme/palettes';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import { fullName } from '../../utils/names';
import Avatar from '../../components/Avatar';
import ConfirmDialog from '../../components/ConfirmDialog';
import ListRow from '../../components/ListRow';
import SectionHeader from '../../components/SectionHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const state = useAppState();
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const dispatch = useAppDispatch();
  const [confirmReset, setConfirmReset] = useState(false);

  // Reset Demo Data: removes only this app's saved key, then loads fresh sample data (signed out,
  // default appearance). Because the user is signed out, the navigator shows Welcome again.
  const reset = async () => {
    setConfirmReset(false);
    await clearSavedState();
    dispatch(resetDemo(createInitialState()));
  };

  // The one current-user record in the store; the phone is the number entered at sign-in.
  const me = selectCurrentUser(state);
  const name = fullName(me);
  const { appearance } = state;
  const appearanceSummary = `${appearance.theme === 'dark' ? 'Dark' : 'Light'} · ${ACCENT_LABELS[appearance.accent]} · ${Math.round(appearance.textScale * 100)}%`;

  return (
    <View style={[s.screen, { backgroundColor: colors.groupedBackground }]}>
      {/* Telegram-style tall profile header. */}
      <View style={[s.header, { paddingTop: insets.top }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={s.back} accessibilityRole="button" accessibilityLabel="Back">
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.headerText} />
        </Pressable>
        <View style={s.identity}>
          <Avatar name={name} seed={me.id} imageKey={me.photoKey} size={72} />
          <View style={s.identityText}>
            <Text style={s.name} numberOfLines={2}>
              {name}
            </Text>
            <Text style={s.status} numberOfLines={1}>
              {selectUserStatusText(me)}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: theme.spacing(6) + insets.bottom }}>
        <View style={s.card}>
          <SectionHeader title="Account" />
          <ListRow icon="phone-outline" title={me.phone} subtitle="Phone number" showSeparator={false} />
          <ListRow icon="at" title={`@${me.username}`} subtitle="Username" showSeparator={false} />
          {me.bio ? <ListRow icon="information-outline" title={me.bio} subtitle="Bio" showSeparator={false} /> : null}
        </View>

        <View style={s.card}>
          <SectionHeader title="Settings" />
          <ListRow
            icon="palette-outline"
            title="Chat Appearance"
            subtitle={appearanceSummary}
            showSeparator={false}
            onPress={() => navigation.navigate('ChatAppearance')}
          />
        </View>

        {/* Shown so the screen looks like Telegram's, but clearly marked: these do nothing here. */}
        <View style={s.card}>
          <SectionHeader title="Not available in this demo" />
          <View style={s.dimmed} accessibilityLabel="Notifications and Sounds, Privacy and Security, Data and Storage: not available in this demo">
            <ListRow icon="bell-outline" title="Notifications and Sounds" showSeparator={false} />
            <ListRow icon="lock-outline" title="Privacy and Security" showSeparator={false} />
            <ListRow icon="database-outline" title="Data and Storage" showSeparator={false} />
          </View>
        </View>

        <View style={s.card}>
          <SectionHeader title="Demo" />
          <ListRow
            icon="restore"
            title="Reset Demo Data"
            subtitle="Restore the sample chats and appearance, then sign out"
            titleColor="danger"
            showSeparator={false}
            onPress={() => setConfirmReset(true)}
          />
        </View>

        <Text style={s.footer}>
          Unofficial educational prototype — not affiliated with or endorsed by Telegram.{'\n'}React Native (Expo) · fictional local data only
        </Text>
      </ScrollView>

      <ConfirmDialog
        visible={confirmReset}
        title="Reset demo data?"
        message="Your sent messages, new groups and channels, reactions and appearance settings will be removed. The original sample chats come back and you will return to the Welcome screen."
        confirmLabel="Reset"
        destructive
        onConfirm={reset}
        onCancel={() => setConfirmReset(false)}
      />
    </View>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    screen: { flex: 1 },
    header: { backgroundColor: colors.header, paddingBottom: spacing(5), elevation: 3 },
    back: { padding: spacing(3), marginLeft: spacing(1), alignSelf: 'flex-start' },
    identity: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(5), marginTop: spacing(1) },
    identityText: { flex: 1, marginLeft: spacing(4) },
    name: { color: colors.headerText, fontSize: font('header'), fontWeight: weights.medium },
    status: { color: colors.headerSubtext, fontSize: font('secondary'), marginTop: 2 },
    card: { backgroundColor: colors.surface, marginTop: spacing(2.5) },
    dimmed: { opacity: 0.45 },
    footer: { textAlign: 'center', color: colors.textSecondary, fontSize: font('small'), lineHeight: font('small') * 1.4, marginTop: spacing(5), paddingHorizontal: spacing(6) },
  });
}
