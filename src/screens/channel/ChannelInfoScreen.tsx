// Screen 17 — Channel Info (opened by tapping the Channel Feed header).
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { toggleChannelNotifications } from '../../store/actions';
import { isChannel, selectChatSubtitle, selectSharedMedia } from '../../store/selectors';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import Avatar from '../../components/Avatar';
import ListRow from '../../components/ListRow';
import NotFound from '../../components/NotFound';
import SectionHeader from '../../components/SectionHeader';
import SwitchRow from '../../components/SwitchRow';

type Props = NativeStackScreenProps<RootStackParamList, 'ChannelInfo'>;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function ChannelInfoScreen({ navigation, route }: Props) {
  const { chatId } = route.params;
  const state = useAppState();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);

  const chat = state.chats[chatId];
  if (!isChannel(chat)) return <NotFound title="Channel Info" message="This channel could not be found." onBack={() => navigation.goBack()} />;

  const media = selectSharedMedia(state, chatId); // this channel only
  const mediaSummary = [plural(media.photos.length, 'photo'), plural(media.files.length, 'file'), plural(media.links.length, 'link')].join(', ');

  return (
    <View style={[s.screen, { backgroundColor: colors.groupedBackground }]}>
      {/* Telegram-style tall header: photo, name and subscriber count on the toolbar colour. */}
      <View style={[s.header, { paddingTop: insets.top }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={s.back} accessibilityRole="button" accessibilityLabel="Back">
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.headerText} />
        </Pressable>
        <View style={s.identity}>
          <Avatar name={chat.title} seed={chat.id} imageKey={chat.photoKey} size={72} />
          <View style={s.identityText}>
            <Text style={s.name} numberOfLines={3}>
              {chat.title}
            </Text>
            <Text style={s.status} numberOfLines={1}>
              {selectChatSubtitle(state, chat)}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: theme.spacing(6) + insets.bottom }}>
        <View style={s.card}>
          <SectionHeader title="Info" />
          {chat.description !== '' ? (
            // Whole description with its line breaks (not cut to one line).
            <View style={s.textRow}>
              <MaterialCommunityIcons name="information-outline" size={24} color={colors.icon} style={s.textIcon} />
              <View style={s.flex}>
                <Text style={s.textValue}>{chat.description}</Text>
                <Text style={s.textLabel}>Description</Text>
              </View>
            </View>
          ) : null}
          <View style={s.textRow}>
            <MaterialCommunityIcons name="link-variant" size={24} color={colors.icon} style={s.textIcon} />
            <View style={s.flex}>
              <Text style={[s.textValue, { color: colors.link }]} numberOfLines={1}>
                {chat.link}
              </Text>
              <Text style={s.textLabel}>Link (fictional, offline demo)</Text>
            </View>
          </View>
        </View>

        <View style={s.card}>
          {/* notificationsOn and the Chat List 🔇 (muted) always change together. */}
          <SwitchRow
            icon="bell-outline"
            title="Notifications"
            subtitle={chat.notificationsOn ? 'On' : 'Off'}
            value={chat.notificationsOn}
            onValueChange={() => dispatch(toggleChannelNotifications(chatId))}
            showSeparator={false}
          />
          <ListRow
            icon="image-multiple-outline"
            title="Shared Media"
            subtitle={mediaSummary}
            showSeparator={false}
            onPress={() => navigation.navigate('SharedMedia', { chatId })}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    screen: { flex: 1 },
    flex: { flex: 1 },
    header: { backgroundColor: colors.header, paddingBottom: spacing(5), elevation: 3 },
    back: { padding: spacing(3), marginLeft: spacing(1), alignSelf: 'flex-start' },
    identity: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(5), marginTop: spacing(1) },
    identityText: { flex: 1, marginLeft: spacing(4) },
    name: { color: colors.headerText, fontSize: font('header'), fontWeight: weights.medium },
    status: { color: colors.headerSubtext, fontSize: font('secondary'), marginTop: 2 },
    card: { backgroundColor: colors.surface, marginTop: spacing(2.5) },
    textRow: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: spacing(4), paddingVertical: spacing(2.5) },
    textIcon: { width: 24, marginRight: spacing(8) },
    textValue: { fontSize: font('body'), color: colors.text, lineHeight: font('body') * 1.35 },
    textLabel: { fontSize: font('small'), color: colors.textSecondary, marginTop: 2 },
  });
}
