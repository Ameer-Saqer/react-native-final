// Screen 18 — New Channel.
import { useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { createChannel } from '../../store/actions';
import { uniqueChannelLink } from '../../store/reducer';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import { CHANNEL_DESCRIPTION_MAX, isValidChannelName, normalizeChannelDescription, normalizeChannelName } from '../../utils/channelText';
import { GROUP_NAME_MAX } from '../../utils/groupName';
import { makeChannelLink } from '../../utils/ids';
import ChatHeader from '../../components/ChatHeader';
import HeaderIconButton from '../../components/HeaderIconButton';

type Props = NativeStackScreenProps<RootStackParamList, 'NewChannel'>;

export default function NewChannelScreen({ navigation }: Props) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [focused, setFocused] = useState<'name' | 'description' | null>(null);
  const creating = useRef(false); // blocks a second Create from a fast double tap

  const valid = isValidChannelName(name);
  // Live preview of the fictional public link the channel will get (no Telegram connection).
  const linkPreview = valid ? uniqueChannelLink(state, makeChannelLink(normalizeChannelName(name))) : 't.me/…';

  const create = () => {
    if (!valid || creating.current) return;
    creating.current = true;
    const action = createChannel(normalizeChannelName(name), normalizeChannelDescription(description));
    dispatch(action); // CREATE_CHANNEL: I am the owner; the reducer keeps the link unique
    if (action.type !== 'CREATE_CHANNEL') return;
    // Replace the form: back from the new channel goes to the Chat List.
    navigation.dispatch(
      CommonActions.reset({ index: 1, routes: [{ name: 'ChatList' }, { name: 'ChannelFeed', params: { chatId: action.chatId } }] }),
    );
  };

  return (
    <View style={[s.screen, { backgroundColor: colors.groupedBackground }]}>
      <ChatHeader
        title="New Channel"
        onBack={() => navigation.goBack()}
        right={<HeaderIconButton icon="check" accessibilityLabel="Create channel" onPress={create} disabled={!valid} />}
      />
      <KeyboardAvoidingView style={s.flex} behavior="padding">
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: theme.spacing(6) + insets.bottom }}>
          <View style={s.card}>
            <View style={s.nameRow}>
              {/* Placeholder only: no photo picker, so no extra permissions or packages. */}
              <View style={[s.photo, { backgroundColor: colors.accent }]} accessibilityLabel="Channel photo placeholder">
                <MaterialCommunityIcons name="camera-outline" size={28} color={colors.textOnAccent} />
              </View>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Channel name"
                placeholderTextColor={colors.textSecondary}
                maxLength={GROUP_NAME_MAX}
                autoFocus
                returnKeyType="next"
                onFocus={() => setFocused('name')}
                onBlur={() => setFocused(null)}
                style={[s.input, { borderBottomColor: focused === 'name' ? colors.accent : colors.separator }]}
                accessibilityLabel="Channel name"
              />
            </View>
            {name.length > 0 && !valid ? <Text style={s.error}>The name cannot be only spaces.</Text> : null}

            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Description (optional)"
              placeholderTextColor={colors.textSecondary}
              multiline
              maxLength={CHANNEL_DESCRIPTION_MAX}
              textAlignVertical="top"
              onFocus={() => setFocused('description')}
              onBlur={() => setFocused(null)}
              style={[s.description, { borderBottomColor: focused === 'description' ? colors.accent : colors.separator }]}
              accessibilityLabel="Channel description"
            />
          </View>
          <Text style={s.hint}>You can provide an optional description for your channel.</Text>
          <Text style={s.hint}>
            Public link: <Text style={{ color: colors.link }}>{linkPreview}</Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function makeStyles({ colors, font, spacing }: AppTheme) {
  return StyleSheet.create({
    screen: { flex: 1 },
    flex: { flex: 1 },
    card: { backgroundColor: colors.surface, paddingBottom: spacing(4) },
    nameRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(4), paddingTop: spacing(4) },
    photo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
    input: { flex: 1, minWidth: 0, marginLeft: spacing(4), fontSize: font('body'), color: colors.text, borderBottomWidth: 2, paddingVertical: spacing(2) }, // minWidth 0: may shrink at 130%
    error: { color: colors.danger, fontSize: font('small'), marginTop: spacing(1), marginLeft: spacing(4) + 64 + spacing(4) },
    description: {
      marginHorizontal: spacing(4),
      marginTop: spacing(5),
      minHeight: font('body') * 3,
      maxHeight: font('body') * 9,
      fontSize: font('body'),
      color: colors.text,
      borderBottomWidth: 2,
      paddingVertical: spacing(2),
    },
    hint: { fontSize: font('small'), color: colors.textSecondary, paddingHorizontal: spacing(4), marginTop: spacing(3) },
  });
}
