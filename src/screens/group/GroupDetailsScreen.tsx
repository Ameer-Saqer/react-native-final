// Screen 15 — New Group: Group Details (name + members, then Create).
import { useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { User } from '../../types/models';
import type { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { createGroup } from '../../store/actions';
import { selectUserStatusText } from '../../store/selectors';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import { GROUP_NAME_MAX, isValidGroupName, normalizeGroupName } from '../../utils/groupName';
import { fullName } from '../../utils/names';
import Avatar from '../../components/Avatar';
import ChatHeader from '../../components/ChatHeader';
import HeaderIconButton from '../../components/HeaderIconButton';
import ListRow from '../../components/ListRow';
import SectionHeader from '../../components/SectionHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'GroupDetails'>;

export default function GroupDetailsScreen({ navigation, route }: Props) {
  const { memberIds, draftName } = route.params;
  const state = useAppState();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const [name, setName] = useState(draftName ?? '');
  const [focused, setFocused] = useState(false);
  const creating = useRef(false); // blocks a second Create from a fast double tap

  const members = [...new Set(memberIds)].map(id => state.users[id]).filter((u): u is User => u !== undefined && u.id !== state.currentUserId);
  const valid = isValidGroupName(name) && members.length > 0;

  // Keep the typed name on Select Members too, so Back → Next brings it back.
  const onChangeName = (text: string) => {
    setName(text);
    const routes = navigation.getState().routes;
    const previous = routes[routes.length - 2];
    if (previous?.name === 'NewGroupMembers') {
      navigation.dispatch({ ...CommonActions.setParams({ draftName: text }), source: previous.key });
    }
  };

  const create = () => {
    if (!valid || creating.current) return;
    creating.current = true;
    // CREATE_GROUP adds me as creator and administrator and every selected member exactly once.
    const action = createGroup(normalizeGroupName(name), members.map(m => m.id));
    dispatch(action);
    if (action.type !== 'CREATE_GROUP') return;
    // Replace the whole wizard: back from the new group goes to the Chat List.
    navigation.dispatch(
      CommonActions.reset({ index: 1, routes: [{ name: 'ChatList' }, { name: 'GroupChat', params: { chatId: action.chatId } }] }),
    );
  };

  return (
    <View style={[s.screen, { backgroundColor: colors.background }]}>
      <ChatHeader
        title="New Group"
        onBack={() => navigation.goBack()}
        right={<HeaderIconButton icon="check" accessibilityLabel="Create group" onPress={create} disabled={!valid} />}
      />
      <KeyboardAvoidingView style={s.flex} behavior="padding">
        <FlatList
          data={members}
          keyExtractor={u => u.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: theme.spacing(4) + insets.bottom }}
          ListHeaderComponent={
            <View>
              <View style={s.nameRow}>
                {/* Placeholder only: no photo picker, so no extra permissions or packages. */}
                <View style={[s.photo, { backgroundColor: colors.accent }]} accessibilityLabel="Group photo placeholder">
                  <MaterialCommunityIcons name="camera-outline" size={28} color={colors.textOnAccent} />
                </View>
                <TextInput
                  value={name}
                  onChangeText={onChangeName}
                  placeholder="Group name"
                  placeholderTextColor={colors.textSecondary}
                  maxLength={GROUP_NAME_MAX}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={create}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  style={[s.input, { borderBottomColor: focused ? colors.accent : colors.separator }]}
                  accessibilityLabel="Group name"
                />
              </View>
              {name.length > 0 && !isValidGroupName(name) ? <Text style={s.error}>The name cannot be only spaces.</Text> : null}
              <SectionHeader title={`${members.length} member${members.length === 1 ? '' : 's'}`} />
            </View>
          }
          renderItem={({ item }) => (
            <ListRow
              left={<Avatar name={fullName(item)} seed={item.id} imageKey={item.photoKey} size={46} />}
              title={fullName(item)}
              subtitle={selectUserStatusText(item)}
              subtitleColor={item.status === 'online' ? 'accent' : 'normal'}
              showSeparator={false}
            />
          )}
        />
      </KeyboardAvoidingView>
    </View>
  );
}

function makeStyles({ colors, font, spacing }: AppTheme) {
  return StyleSheet.create({
    screen: { flex: 1 },
    flex: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(4), paddingVertical: spacing(4), backgroundColor: colors.surface },
    photo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
    input: { flex: 1, minWidth: 0, marginLeft: spacing(4), fontSize: font('body'), color: colors.text, borderBottomWidth: 2, paddingVertical: spacing(2) }, // minWidth 0: may shrink at 130%
    error: { color: colors.danger, fontSize: font('small'), paddingHorizontal: spacing(4), marginTop: -spacing(2), marginBottom: spacing(2), marginLeft: 64 + spacing(4) },
  });
}
