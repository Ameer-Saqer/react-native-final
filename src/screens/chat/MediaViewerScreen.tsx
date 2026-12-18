// Screen 11 — Media Viewer: full-screen photos of one chat, swipe left/right between them.
import { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Message } from '../../types/models';
import type { RootStackParamList } from '../../navigation/types';
import { mediaSources } from '../../data/mediaSources';
import { useAppState } from '../../store/AppStore';
import { useAppTheme } from '../../theme/ThemeContext';
import { clampIndex, selectChatPhotos, viewerStartIndex } from '../../store/timeline';
import { formatClock, formatDateSeparator } from '../../utils/formatTime';
import { fullName } from '../../utils/names';

type Props = NativeStackScreenProps<RootStackParamList, 'MediaViewer'>;

// The viewer is always dark, like Telegram, whatever the app theme.
const VIEWER_BG = '#000000';
const BAR_BG = 'rgba(0,0,0,0.55)';
const TEXT = '#FFFFFF';
const SUBTEXT = 'rgba(255,255,255,0.7)';

export default function MediaViewerScreen({ navigation, route }: Props) {
  const { chatId, messageId } = route.params;
  const state = useAppState();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { font } = useAppTheme(); // text size follows the app setting; colours stay dark

  const photos = useMemo(() => selectChatPhotos(state, chatId), [state, chatId]);
  const start = viewerStartIndex(photos, messageId);
  const [index, setIndex] = useState(start);
  const current: Message | undefined = photos[clampIndex(index, photos.length)];

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = clampIndex(Math.round(e.nativeEvent.contentOffset.x / width), photos.length);
    if (next !== index) setIndex(next);
  };

  const sender = current ? state.users[current.senderId] : undefined;
  const senderName = current?.senderId === state.currentUserId ? 'You' : sender ? fullName(sender) : '';
  const date = current ? `${formatDateSeparator(current.createdAt)} at ${formatClock(current.createdAt)}` : '';

  return (
    <View style={[styles.screen, { backgroundColor: VIEWER_BG }]}>
      {photos.length > 0 ? (
        <FlatList
          data={photos}
          keyExtractor={p => p.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={start}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onScroll={onScroll}
          scrollEventThrottle={16}
          renderItem={({ item }) =>
            item.imageKey ? (
              // "contain" keeps the photo's aspect ratio inside the screen.
              <Image
                source={mediaSources[item.imageKey]}
                style={{ width, height }}
                resizeMode="contain"
                accessibilityLabel={item.text ? `Photo: ${item.text}` : 'Photo'}
              />
            ) : (
              <View style={{ width, height }} />
            )
          }
        />
      ) : (
        <View style={styles.missing}>
          <MaterialCommunityIcons name="image-off-outline" size={48} color={SUBTEXT} />
          <Text style={{ color: SUBTEXT, marginTop: 12 }}>This photo is not available.</Text>
        </View>
      )}

      {/* Top bar: back, sender and date, position. */}
      <View style={[styles.topBar, { paddingTop: insets.top }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.back} accessibilityRole="button" accessibilityLabel="Back">
          <MaterialCommunityIcons name="arrow-left" size={24} color={TEXT} />
        </Pressable>
        <View style={styles.titles}>
          <Text style={[styles.title, { fontSize: font('title') }]} numberOfLines={1}>
            {senderName}
          </Text>
          <Text style={[styles.subtitle, { fontSize: font('small') }]} numberOfLines={1}>
            {date}
          </Text>
        </View>
        {photos.length > 0 ? (
          <Text style={[styles.position, { fontSize: font('secondary') }]} accessibilityLabel={`Photo ${index + 1} of ${photos.length}`}>
            {index + 1} of {photos.length}
          </Text>
        ) : null}
      </View>

      {current?.text ? (
        <View style={[styles.captionBar, { paddingBottom: 14 + insets.bottom }]}>
          <Text style={[styles.caption, { fontSize: font('secondary'), lineHeight: font('secondary') * 1.4 }]}>{current.text}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', backgroundColor: BAR_BG, paddingBottom: 6 },
  back: { padding: 12, marginLeft: 4 },
  titles: { flex: 1, marginLeft: 8 },
  title: { color: TEXT, fontSize: 17, fontWeight: '500' },
  subtitle: { color: SUBTEXT, fontSize: 13, marginTop: 1 },
  position: { color: TEXT, fontSize: 15, marginRight: 16, marginLeft: 8 },
  captionBar: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: BAR_BG, paddingHorizontal: 16, paddingTop: 12 },
  caption: { color: TEXT, fontSize: 15, lineHeight: 21 },
});
