// Screen 10 — Shared Media (Media / Files / Links). Works for any chat ID, so groups and
// channels can open it in later phases too.
import { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../navigation/types';
import type { Message, SharedFile, SharedLink } from '../../types/models';
import { mediaSources } from '../../data/mediaSources';
import { useAppState } from '../../store/AppStore';
import { selectChatTitle, selectSharedMedia } from '../../store/selectors';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import { formatChatListTime } from '../../utils/formatTime';
import { fileExtension, formatFileSize, linkDomain } from '../../utils/files';
import { hashString } from '../../utils/names';
import ChatHeader from '../../components/ChatHeader';
import NotFound from '../../components/NotFound';

type Props = NativeStackScreenProps<RootStackParamList, 'SharedMedia'>;
type Tab = 'media' | 'files' | 'links';
const TABS: { key: Tab; label: string }[] = [
  { key: 'media', label: 'Media' },
  { key: 'files', label: 'Files' },
  { key: 'links', label: 'Links' },
];
const COLUMNS = 3;
const GAP = 2;

export default function SharedMediaScreen({ navigation, route }: Props) {
  const { chatId } = route.params;
  const state = useAppState();
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const s = useMemo(() => makeStyles(theme), [theme]);
  // This screen stays in the stack under Media Viewer, so the tab (and each list's scroll
  // position, because all three lists stay mounted) are still there when you come back.
  const [tab, setTab] = useState<Tab>('media');

  const chat = state.chats[chatId];
  const media = useMemo(() => selectSharedMedia(state, chatId), [state, chatId]);
  if (!chat) return <NotFound title="Shared Media" message="This conversation could not be found." onBack={() => navigation.goBack()} />;

  const tile = (width - GAP * (COLUMNS - 1)) / COLUMNS;
  const now = Date.now();
  const bottom = { paddingBottom: theme.spacing(4) + insets.bottom };
  const empty = (icon: keyof typeof MaterialCommunityIcons.glyphMap, text: string) => (
    <View style={s.empty}>
      <MaterialCommunityIcons name={icon} size={48} color={colors.textSecondary} />
      <Text style={s.emptyText}>{text}</Text>
    </View>
  );

  return (
    <View style={[s.screen, { backgroundColor: colors.background }]}>
      <ChatHeader title="Shared Media" subtitle={selectChatTitle(state, chat)} onBack={() => navigation.goBack()} />

      <View style={s.tabs} accessibilityRole="tablist">
        {TABS.map(t => {
          const active = t.key === tab;
          return (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              style={s.tab}
              android_ripple={{ color: colors.separator }}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <Text style={[s.tabText, { color: active ? colors.accentText : colors.textSecondary }]}>{t.label}</Text>
              <View style={[s.tabLine, active && { backgroundColor: colors.accent }]} />
            </Pressable>
          );
        })}
      </View>

      <View style={[s.flex, tab !== 'media' && s.hidden]}>
        <FlatList<Message>
          data={media.photos}
          keyExtractor={m => m.id}
          numColumns={COLUMNS}
          columnWrapperStyle={{ gap: GAP }}
          contentContainerStyle={[{ gap: GAP }, bottom]}
          renderItem={({ item }) =>
            item.imageKey ? (
              <Pressable
                onPress={() => navigation.navigate('MediaViewer', { chatId, messageId: item.id })}
                accessibilityRole="imagebutton"
                accessibilityLabel={item.text ? `Photo: ${item.text}` : 'Photo'}
              >
                <Image source={mediaSources[item.imageKey]} style={{ width: tile, height: tile }} />
              </Pressable>
            ) : null
          }
          ListEmptyComponent={empty('image-outline', 'No photos in this chat yet')}
        />
      </View>

      <View style={[s.flex, tab !== 'files' && s.hidden]}>
        <FlatList<SharedFile>
          data={media.files}
          keyExtractor={f => f.id}
          contentContainerStyle={bottom}
          renderItem={({ item }) => {
            const ext = fileExtension(item.fileName);
            return (
              <View style={s.itemRow}>
                <View style={[s.fileIcon, { backgroundColor: colors.avatarColors[hashString(ext) % colors.avatarColors.length] }]}>
                  <Text style={s.fileExt}>{ext.slice(0, 4).toUpperCase()}</Text>
                </View>
                <View style={s.itemBody}>
                  <Text style={s.itemTitle} numberOfLines={1}>
                    {item.fileName}
                  </Text>
                  <Text style={s.itemSub} numberOfLines={1}>
                    {formatFileSize(item.sizeKb)} · {formatChatListTime(item.createdAt, now)}
                  </Text>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={empty('file-outline', 'No files in this chat yet')}
        />
      </View>

      <View style={[s.flex, tab !== 'links' && s.hidden]}>
        <FlatList<SharedLink>
          data={media.links}
          keyExtractor={l => l.id}
          contentContainerStyle={bottom}
          renderItem={({ item }) => {
            const domain = linkDomain(item.url);
            return (
              <View style={s.itemRow}>
                <View style={[s.fileIcon, { backgroundColor: colors.avatarColors[hashString(domain) % colors.avatarColors.length] }]}>
                  <Text style={s.linkLetter}>{domain.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={s.itemBody}>
                  <Text style={s.itemTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={s.itemSub} numberOfLines={2}>
                    {item.description}
                  </Text>
                  <Text style={[s.itemSub, { color: colors.link }]} numberOfLines={1}>
                    {item.url}
                  </Text>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={empty('link-variant', 'No links in this chat yet')}
        />
      </View>
    </View>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    screen: { flex: 1 },
    flex: { flex: 1 },
    hidden: { display: 'none' },
    tabs: { flexDirection: 'row', backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator },
    tab: { flex: 1, alignItems: 'center', paddingTop: spacing(3.5) },
    tabText: { fontSize: font('secondary'), fontWeight: weights.medium, marginBottom: spacing(3) },
    tabLine: { height: 3, alignSelf: 'stretch', marginHorizontal: spacing(6), borderTopLeftRadius: 3, borderTopRightRadius: 3 },
    itemRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(4), paddingVertical: spacing(2.5) },
    fileIcon: { width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    fileExt: { color: colors.textOnAccent, fontSize: font('caption'), fontWeight: weights.bold },
    linkLetter: { color: colors.textOnAccent, fontSize: font('header'), fontWeight: weights.bold },
    itemBody: {
      flex: 1,
      marginLeft: spacing(3.5),
      paddingBottom: spacing(2.5),
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    itemTitle: { fontSize: font('body'), color: colors.text },
    itemSub: { fontSize: font('small'), color: colors.textSecondary, marginTop: 2 },
    empty: { alignItems: 'center', marginTop: 64, paddingHorizontal: 32 },
    emptyText: { marginTop: 12, color: colors.textSecondary, fontSize: font('secondary'), textAlign: 'center' },
  });
}
