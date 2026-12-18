// TEMPORARY Phase 1 screen (not one of the 20 required screens).
// Shows every reusable component with real sample data, and lets you switch
// theme / accent / text size to check that everything follows the theme.
// No longer reachable in the app (the Chat List replaced it in Phase 3). Kept only as a development reference.
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { AccentName, ChatType } from '../../types/models';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { sendMessage, setAppearance, toggleReaction } from '../../store/actions';
import { selectChatList, selectChatTitle, selectCurrentUser, selectLastMessage, selectMessages } from '../../store/selectors';
import { useAppTheme } from '../../theme/ThemeContext';
import { ACCENT_NAMES, accents } from '../../theme/palettes';
import { TEXT_SCALE_MAX, TEXT_SCALE_MIN, TEXT_SCALE_STEP } from '../../theme/typography';
import { countries, DEFAULT_COUNTRY_CODE, type Country } from '../../data/countries';
import { formatChatListTime, formatClock } from '../../utils/formatTime';
import { fullName } from '../../utils/names';
import Avatar from '../../components/Avatar';
import ChatHeader from '../../components/ChatHeader';
import ChatListItem from '../../components/ChatListItem';
import CodeInput from '../../components/CodeInput';
import Composer from '../../components/Composer';
import CountryPicker from '../../components/CountryPicker';
import DateSeparator from '../../components/DateSeparator';
import Fab from '../../components/Fab';
import ListRow from '../../components/ListRow';
import MessageBubble from '../../components/MessageBubble';
import SearchBar from '../../components/SearchBar';
import SectionHeader from '../../components/SectionHeader';
import SideMenu from '../../components/SideMenu';
import SwitchRow from '../../components/SwitchRow';

// The gallery has no real screens to open yet (they come in later phases).
// Every tap answers with a short Alert naming the screen it will open, so nothing looks stuck.
const FUTURE_CHAT_SCREEN: Record<ChatType, string> = {
  private: 'Private Chat (screen 8, Phase 4)',
  group: 'Group Chat (screen 12, Phase 5)',
  channel: 'Channel Feed (screen 16, Phase 6)',
};

function showComingLater(title: string, screen: string) {
  Alert.alert(title, `This will open ${screen}. Navigation is implemented in a later phase.`);
}

// Space kept free at the bottom so the floating button never covers the last rows.
const FAB_CLEARANCE = 96;

export default function ComponentGalleryScreen() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { colors, font } = theme;
  const insets = useSafeAreaInsets();
  const me = selectCurrentUser(state);

  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [code, setCode] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [country, setCountry] = useState<Country>(countries.find(c => c.code === DEFAULT_COUNTRY_CODE) ?? countries[0]);
  const [switchOn, setSwitchOn] = useState(true);

  const groupMessages = selectMessages(state, 'c_team').slice(-4);
  const channelPosts = selectMessages(state, 'c_news').slice(-2);
  const privateMessages = selectMessages(state, 'c_maya').slice(-5);
  const scale = state.appearance.textScale;

  return (
    <View style={[styles.screen, { backgroundColor: colors.groupedBackground }]}>
      <ChatHeader
        title="Component gallery"
        subtitle="Phase 1 · temporary"
        right={
          <Pressable onPress={() => setMenuOpen(true)} hitSlop={10} style={styles.headerIcon} accessibilityLabel="Open side menu">
            <MaterialCommunityIcons name="menu" size={24} color={colors.headerText} />
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: FAB_CLEARANCE + insets.bottom }}
        keyboardShouldPersistTaps="handled"
      >
        {/* ---------- Appearance controls ---------- */}
        <SectionHeader title="Appearance (theme system)" />
        <SwitchRow
          title="Dark theme"
          icon="weather-night"
          value={state.appearance.theme === 'dark'}
          onValueChange={on => dispatch(setAppearance({ theme: on ? 'dark' : 'light' }))}
        />
        <View style={[styles.pad, { backgroundColor: colors.surface }]}>
          <View style={styles.accentRow}>
            {ACCENT_NAMES.map((name: AccentName) => (
              <Pressable
                key={name}
                onPress={() => dispatch(setAppearance({ accent: name }))}
                accessibilityLabel={`${accents[name].label} accent`}
                style={[
                  styles.swatch,
                  { backgroundColor: theme.mode === 'dark' ? accents[name].primaryDark : accents[name].primary },
                  state.appearance.accent === name && { borderColor: colors.text, borderWidth: 3 },
                ]}
              />
            ))}
          </View>
          <View style={styles.scaleRow}>
            <Pressable
              onPress={() => dispatch(setAppearance({ textScale: scale - TEXT_SCALE_STEP }))}
              disabled={scale <= TEXT_SCALE_MIN}
              style={[styles.scaleButton, { backgroundColor: colors.inputBackground }]}
            >
              <Text style={{ color: colors.text, fontSize: 16 }}>A−</Text>
            </Pressable>
            <Text style={{ color: colors.text, fontSize: font('body') }}>Text size {Math.round(scale * 100)}%</Text>
            <Pressable
              onPress={() => dispatch(setAppearance({ textScale: scale + TEXT_SCALE_STEP }))}
              disabled={scale >= TEXT_SCALE_MAX}
              style={[styles.scaleButton, { backgroundColor: colors.inputBackground }]}
            >
              <Text style={{ color: colors.text, fontSize: 20 }}>A+</Text>
            </Pressable>
          </View>
        </View>

        {/* ---------- Chat list rows ---------- */}
        <SectionHeader title="ChatListItem (from the store)" />
        {selectChatList(state).slice(0, 5).map(chat => {
          const last = selectLastMessage(state, chat.id);
          const mine = last?.senderId === me.id;
          const sender = last && chat.type === 'group' ? (mine ? 'You' : state.users[last.senderId]?.firstName) : undefined;
          const otherUser = chat.type === 'private' ? state.users[chat.userId] : undefined;
          return (
            <ChatListItem
              key={chat.id}
              title={selectChatTitle(state, chat)}
              avatarSeed={chat.id}
              avatarImageKey={otherUser?.photoKey ?? chat.photoKey}
              online={otherUser?.status === 'online'}
              chatType={chat.type}
              preview={last?.text ?? (last?.kind === 'image' ? 'Photo' : '')}
              senderPrefix={sender}
              time={last ? formatChatListTime(last.createdAt) : ''}
              unreadCount={chat.unreadCount}
              pinned={chat.pinned}
              muted={chat.muted}
              outgoingStatus={mine ? last?.status : undefined}
              onPress={() => showComingLater(selectChatTitle(state, chat), FUTURE_CHAT_SCREEN[chat.type])}
            />
          );
        })}

        {/* ---------- Bubbles ---------- */}
        <SectionHeader title="MessageBubble · DateSeparator · Composer" />
        <View style={{ backgroundColor: colors.chatBackground, paddingVertical: 8 }}>
          <DateSeparator label="Today" />
          {privateMessages.map(m => (
            <MessageBubble
              key={m.id}
              isOutgoing={m.senderId === me.id}
              time={formatClock(m.createdAt)}
              text={m.text}
              imageKey={m.imageKey}
              status={m.status}
              onImagePress={() => showComingLater('Photo', 'Media Viewer (screen 11, Phase 4)')}
            />
          ))}
          <DateSeparator label="Group: sender names" />
          {groupMessages.map(m =>
            m.kind === 'service' ? (
              <DateSeparator key={m.id} label={m.text ?? ''} />
            ) : (
              <MessageBubble
                key={m.id}
                isOutgoing={m.senderId === me.id}
                time={formatClock(m.createdAt)}
                text={m.text}
                imageKey={m.imageKey}
                status={m.status}
                senderName={m.senderId === me.id ? undefined : fullName(state.users[m.senderId])}
                senderSeed={m.senderId}
              />
            ),
          )}
          <DateSeparator label="Channel: views and reactions (tap one)" />
          {channelPosts.map(m => (
            <MessageBubble
              key={m.id}
              isOutgoing={false}
              time={formatClock(m.createdAt)}
              text={m.text}
              imageKey={m.imageKey}
              views={m.views}
              reactions={m.reactions}
              onReactionPress={emoji => dispatch(toggleReaction('c_news', m.id, emoji))}
            />
          ))}
        </View>
        <Composer
          value={draft}
          onChangeText={setDraft}
          onSend={() => {
            dispatch(sendMessage('c_maya', draft));
            setDraft('');
          }}
          placeholder="Type, then send (adds to Maya chat above)"
          avoidBottomInset={false}
        />

        {/* ---------- Inputs ---------- */}
        <SectionHeader title="SearchBar · CodeInput · CountryPicker" />
        <View style={{ backgroundColor: colors.surface }}>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Search" />
          <View style={styles.pad}>
            <CodeInput value={code} onChange={setCode} autoFocus={false} error={code.length === 5 && code !== '12345'} />
            <Text style={[styles.note, { color: colors.textSecondary, fontSize: font('small') }]}>
              {code.length === 5 ? (code === '12345' ? 'Correct demo code' : 'Wrong code (red boxes)') : 'Type the demo code 12345'}
            </Text>
          </View>
          <ListRow
            left={<Text style={{ fontSize: font('header') }}>{country.flag}</Text>}
            title={country.name}
            value={country.dialCode}
            onPress={() => setPickerOpen(true)}
          />
        </View>

        {/* ---------- Rows ---------- */}
        <SectionHeader title="ListRow · SwitchRow · Avatar" />
        <ListRow
          icon="account-circle-outline"
          title={fullName(me)}
          subtitle={`@${me.username}`}
          onPress={() => showComingLater('My profile', 'Settings (screen 19, Phase 7)')}
        />
        <ListRow
          left={<Avatar name="Yousef Khalil" seed="u_yousef" size={42} online />}
          title="Yousef Khalil"
          subtitle="online"
          subtitleColor="accent"
          value="admin"
        />
        <ListRow
          icon="logout"
          title="Log out"
          titleColor="danger"
          onPress={() => Alert.alert('Log out', 'Demo row only: shows the danger text style.')}
        />
        <SwitchRow title="Notifications" subtitle={switchOn ? 'On' : 'Off'} icon="bell-outline" value={switchOn} onValueChange={setSwitchOn} />

      </ScrollView>

      <Fab icon="pencil" onPress={() => showComingLater('Compose', 'New Message (screen 7, Phase 3)')} accessibilityLabel="Compose" />

      <SideMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={{ name: fullName(me), phone: me.phone, seed: me.id, imageKey: me.photoKey }}
        onToggleTheme={() => dispatch(setAppearance({ theme: theme.mode === 'dark' ? 'light' : 'dark' }))}
        items={[
          { key: 'group', label: 'New Group', icon: 'account-multiple-outline', onPress: () => showComingLater('New Group', 'New Group: Select Members (screen 14, Phase 5)') },
          { key: 'channel', label: 'New Channel', icon: 'bullhorn-outline', onPress: () => showComingLater('New Channel', 'New Channel (screen 18, Phase 6)') },
          { key: 'contacts', label: 'Contacts', icon: 'account-outline', onPress: () => showComingLater('Contacts', 'Contacts (screen 6, Phase 3)') },
          { key: 'settings', label: 'Settings', icon: 'cog-outline', onPress: () => showComingLater('Settings', 'Settings (screen 19, Phase 7)') },
        ]}
      />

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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerIcon: { padding: 12 },
  pad: { padding: 16 },
  accentRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 },
  swatch: { width: 40, height: 40, borderRadius: 20, borderWidth: 0, borderColor: 'transparent' },
  scaleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scaleButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  note: { textAlign: 'center', marginTop: 10 },
});
