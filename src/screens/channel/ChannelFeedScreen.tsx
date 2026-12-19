// Screen 16 — Channel Feed.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ID } from '../../types/models';
import type { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { toggleChannelNotifications, toggleReaction } from '../../store/actions';
import { isChannel, selectChatSubtitle } from '../../store/selectors';
import { useAppTheme } from '../../theme/ThemeContext';
import ChatHeader from '../../components/ChatHeader';
import ConversationView from '../../components/ConversationView';
import NotFound from '../../components/NotFound';
import ReactionPicker from '../../components/ReactionPicker';

type Props = NativeStackScreenProps<RootStackParamList, 'ChannelFeed'>;

export default function ChannelFeedScreen({ navigation, route }: Props) {
  const { chatId, messageId } = route.params;
  const state = useAppState();
  const dispatch = useAppDispatch();
  const { colors, font, weights } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [pickerFor, setPickerFor] = useState<ID | undefined>();

  const chat = state.chats[chatId];
  if (!isChannel(chat)) {
    return <NotFound title="Channel not found" message="This channel does not exist." onBack={() => navigation.goBack()} />;
  }

  const isOwner = chat.ownerId === state.currentUserId;
  // Reactions live on the messages in the store, so they are still there after leaving and coming back.
  const react = (postId: ID, emoji: string) => dispatch(toggleReaction(chatId, postId, emoji));
  const pickerPost = pickerFor ? state.messages[chatId]?.find(m => m.id === pickerFor) : undefined;

  // Subscribers cannot post: like Telegram, the bottom bar is a Mute / Unmute button instead.
  const subscriberBar = (
    <Pressable
      onPress={() => dispatch(toggleChannelNotifications(chatId))}
      android_ripple={{ color: colors.separator }}
      style={[styles.muteBar, { backgroundColor: colors.surface, borderTopColor: colors.separator, paddingBottom: 14 + insets.bottom }]}
      accessibilityRole="button"
    >
      <Text style={{ color: colors.accentText, fontSize: font('body'), fontWeight: weights.medium }}>{chat.notificationsOn ? 'Mute' : 'Unmute'}</Text>
    </Pressable>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.chatBackground }]}>
      <ChatHeader
        title={chat.title}
        subtitle={selectChatSubtitle(state, chat)} // "1,284 subscribers"
        avatar={{ seed: chat.id, imageKey: chat.photoKey, name: chat.title }}
        onBack={() => navigation.goBack()}
        onPressTitle={() => navigation.navigate('ChannelInfo', { chatId })}
      />
      <ConversationView
        chatId={chatId}
        messageId={messageId}
        broadcast
        emptyTitle="No posts yet"
        emptyText={isOwner ? 'Write the first post for your subscribers.' : 'Posts from this channel will appear here.'}
        onImagePress={id => navigation.navigate('MediaViewer', { chatId, messageId: id })}
        onReactionPress={react}
        onLongPressMessage={setPickerFor}
        // The owner (e.g. after New Channel) may post; SEND_MESSAGE adds views and reactions to channel posts.
        footer={isOwner ? undefined : subscriberBar}
        composerPlaceholder="Broadcast"
      />
      <ReactionPicker
        visible={pickerPost !== undefined}
        selected={pickerPost?.reactions?.find(r => r.mine)?.emoji}
        onPick={emoji => {
          if (pickerFor) react(pickerFor, emoji);
          setPickerFor(undefined);
        }}
        onClose={() => setPickerFor(undefined)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  muteBar: { alignItems: 'center', paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth },
});
