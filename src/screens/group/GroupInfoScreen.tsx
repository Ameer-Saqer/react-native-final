// Screen 13 — Group Info (opened by tapping the Group Chat header).
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { toggleMute } from '../../store/actions';
import { isGroup, selectChatSubtitle, selectGroupMembersForInfo, selectSharedMedia, selectUserStatusText, type GroupMember } from '../../store/selectors';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import { fullName } from '../../utils/names';
import Avatar from '../../components/Avatar';
import ListRow from '../../components/ListRow';
import NotFound from '../../components/NotFound';
import SectionHeader from '../../components/SectionHeader';
import SwitchRow from '../../components/SwitchRow';

type Props = NativeStackScreenProps<RootStackParamList, 'GroupInfo'>;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const ROLE_LABEL = { owner: 'owner', admin: 'admin', member: undefined } as const;

export default function GroupInfoScreen({ navigation, route }: Props) {
  const { chatId } = route.params;
  const state = useAppState();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);

  const chat = state.chats[chatId];
  const members = useMemo(() => selectGroupMembersForInfo(state, chatId), [state, chatId]);
  if (!isGroup(chat)) return <NotFound title="Group Info" message="This group could not be found." onBack={() => navigation.goBack()} />;

  const media = selectSharedMedia(state, chatId);
  const mediaSummary = [plural(media.photos.length, 'photo'), plural(media.files.length, 'file'), plural(media.links.length, 'link')].join(', ');
  const now = Date.now();

  // Everything above the member rows scrolls together with them (one virtualized list).
  const header = (
    <View>
      <View style={[s.header, { paddingTop: insets.top }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={s.back} accessibilityRole="button" accessibilityLabel="Back">
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.headerText} />
        </Pressable>
        <View style={s.identity}>
          <Avatar name={chat.title} seed={chat.id} imageKey={chat.photoKey} size={72} />
          <View style={s.identityText}>
            <Text style={s.name} numberOfLines={2}>
              {chat.title}
            </Text>
            <Text style={s.status} numberOfLines={1}>
              {selectChatSubtitle(state, chat, now)}
            </Text>
          </View>
        </View>
      </View>

      {chat.description.trim() !== '' ? (
        <View style={s.card}>
          <SectionHeader title="Info" />
          {/* Full text (a ListRow title is one line only). */}
          <View style={s.descRow}>
            <MaterialCommunityIcons name="information-outline" size={24} color={colors.icon} style={s.descIcon} />
            <View style={s.flex}>
              <Text style={s.descText}>{chat.description}</Text>
              <Text style={s.descLabel}>Description</Text>
            </View>
          </View>
        </View>
      ) : null}

      <View style={s.card}>
        {/* The same `muted` flag the Chat List shows as 🔇. */}
        <SwitchRow
          icon="bell-outline"
          title="Notifications"
          subtitle={chat.muted ? 'Off' : 'On'}
          value={!chat.muted}
          onValueChange={() => dispatch(toggleMute(chatId))}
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

      <View style={[s.card, s.membersTop]}>
        <SectionHeader title={plural(chat.memberIds.length, 'member')} />
      </View>
    </View>
  );

  const renderMember = ({ item }: { item: GroupMember }) => {
    const isMe = item.user.id === state.currentUserId;
    return (
      <ListRow
        left={<Avatar name={fullName(item.user)} seed={item.user.id} imageKey={item.user.photoKey} size={46} />}
        title={isMe ? `${fullName(item.user)} (you)` : fullName(item.user)}
        subtitle={selectUserStatusText(item.user, now)}
        subtitleColor={item.user.status === 'online' ? 'accent' : 'normal'}
        value={ROLE_LABEL[item.role]}
        showSeparator={false}
      />
    );
  };

  return (
    <View style={[s.screen, { backgroundColor: colors.groupedBackground }]}>
      <FlatList
        data={members}
        keyExtractor={m => m.user.id}
        ListHeaderComponent={header}
        renderItem={renderMember}
        contentContainerStyle={{ paddingBottom: theme.spacing(6) + insets.bottom }}
        style={{ backgroundColor: colors.groupedBackground }}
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
    membersTop: { marginBottom: 0 },
    flex: { flex: 1 },
    descRow: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: spacing(4), paddingVertical: spacing(2.5) },
    descIcon: { width: 24, marginRight: spacing(8) },
    descText: { fontSize: font('body'), color: colors.text, lineHeight: font('body') * 1.35 },
    descLabel: { fontSize: font('small'), color: colors.textSecondary, marginTop: 2 },
  });
}
