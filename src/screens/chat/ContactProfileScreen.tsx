// Screen 9 — Contact Profile (opened by tapping the Private Chat header).
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { toggleMute } from '../../store/actions';
import { selectSharedMedia, selectUserStatusText } from '../../store/selectors';
import { selectPrivateChatUser } from '../../store/timeline';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import { fullName } from '../../utils/names';
import Avatar from '../../components/Avatar';
import ListRow from '../../components/ListRow';
import NotFound from '../../components/NotFound';
import SectionHeader from '../../components/SectionHeader';
import SwitchRow from '../../components/SwitchRow';

type Props = NativeStackScreenProps<RootStackParamList, 'ContactProfile'>;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function ContactProfileScreen({ navigation, route }: Props) {
  const { chatId } = route.params;
  const state = useAppState();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);

  const chat = state.chats[chatId];
  const user = selectPrivateChatUser(state, chatId);
  if (!chat || !user) {
    return <NotFound title="Profile" message="This contact could not be found." onBack={() => navigation.goBack()} />;
  }

  const name = fullName(user);
  const media = selectSharedMedia(state, chatId);
  const mediaSummary = [plural(media.photos.length, 'photo'), plural(media.files.length, 'file'), plural(media.links.length, 'link')].join(', ');
  const online = user.status === 'online';

  // Back to the conversation: returns to the Private Chat already in the stack, or opens it.
  const openChat = () => navigation.popTo('PrivateChat', { chatId });

  return (
    <View style={[s.screen, { backgroundColor: colors.groupedBackground }]}>
      {/* Telegram-style tall profile header: avatar, name and status on the toolbar colour. */}
      <View style={[s.header, { paddingTop: insets.top }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={s.back} accessibilityRole="button" accessibilityLabel="Back">
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.headerText} />
        </Pressable>
        <View style={s.identity}>
          <Avatar name={name} seed={chat.id} imageKey={user.photoKey} size={72} />
          <View style={s.identityText}>
            <Text style={s.name} numberOfLines={2}>
              {name}
            </Text>
            <Text style={[s.status, online && { color: colors.headerText }]} numberOfLines={1}>
              {selectUserStatusText(user)}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: theme.spacing(6) + insets.bottom }}>
        <View style={s.card}>
          <SectionHeader title="Info" />
          <ListRow icon="phone-outline" title={user.phone} subtitle="Mobile" showSeparator={false} />
          <ListRow icon="at" title={`@${user.username}`} subtitle="Username" showSeparator={false} />
          {user.bio ? <ListRow icon="information-outline" title={user.bio} subtitle="Bio" showSeparator={false} /> : null}
        </View>

        <View style={s.card}>
          {/* The same `muted` flag the Chat List shows as 🔇, so both always agree. */}
          <SwitchRow
            icon="bell-outline"
            title="Notifications"
            subtitle={chat.muted ? 'Off' : 'On'}
            value={!chat.muted}
            onValueChange={() => dispatch(toggleMute(chatId))}
            showSeparator={false}
          />
        </View>

        <View style={s.card}>
          <ListRow
            icon="image-multiple-outline"
            title="Shared Media"
            subtitle={mediaSummary}
            showSeparator={false}
            onPress={() => navigation.navigate('SharedMedia', { chatId })}
          />
          <ListRow icon="message-outline" title="Send Message" titleColor="accent" showSeparator={false} onPress={openChat} />
        </View>
      </ScrollView>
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
  });
}
