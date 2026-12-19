// Screen 20 — Chat Appearance: theme, accent colour and message text size, with a live preview.
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../navigation/types';
import type { AccentName, ThemeMode } from '../../types/models';
import { useAppDispatch, useAppState } from '../../store/AppStore';
import { setAppearance } from '../../store/actions';
import { ACCENT_LABELS, ACCENT_NAMES, buildPalette } from '../../theme/palettes';
import { useAppTheme, type AppTheme } from '../../theme/ThemeContext';
import ChatHeader from '../../components/ChatHeader';
import DateSeparator from '../../components/DateSeparator';
import MessageBubble from '../../components/MessageBubble';
import SectionHeader from '../../components/SectionHeader';
import TextSizeSlider from '../../components/TextSizeSlider';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatAppearance'>;

// Fictional preview only — never added to the real conversations in the store.
const PREVIEW = [
  { id: 'p1', out: false, text: 'Hi! Did you see the new chat colours? 🎨', time: '10:41' },
  { id: 'p2', out: true, text: 'Yes! Changing the theme here updates the whole app instantly.', time: '10:42', status: 'read' as const },
  { id: 'p3', out: false, text: 'Try the text size slider too.', time: '10:43' },
  { id: 'p4', out: true, text: 'Looks great 👍', time: '10:44', status: 'sent' as const },
];

const THEMES: { mode: ThemeMode; label: string }[] = [
  { mode: 'light', label: 'Light' },
  { mode: 'dark', label: 'Dark' },
];

export default function ChatAppearanceScreen({ navigation }: Props) {
  const { appearance } = useAppState(); // the single appearance state, also used by ThemeProvider
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);

  // Each control sends only its own field; SET_APPEARANCE merges it, so the others are kept.
  const set = (patch: Parameters<typeof setAppearance>[0]) => dispatch(setAppearance(patch));

  return (
    <View style={[s.screen, { backgroundColor: colors.groupedBackground }]}>
      <ChatHeader title="Chat Appearance" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: theme.spacing(6) + insets.bottom }}>
        {/* Slider first, like Telegram. Its label and value use a fixed size, so nothing above the
            slider changes height while you drag it (the bar stays under your finger). */}
        <View style={[s.card, s.firstCard]}>
          <View style={s.sizeTitleRow}>
            <Text style={s.sizeTitle}>Message text size</Text>
            <Text style={s.value} accessibilityLiveRegion="polite">
              {Math.round(appearance.textScale * 100)}%
            </Text>
          </View>
          <TextSizeSlider value={appearance.textScale} onChange={textScale => set({ textScale })} />
          <Text style={s.hint}>From 85% to 130%. The preview below and every chat update as you move it.</Text>
        </View>

        {/* Live preview: the real MessageBubble and DateSeparator, so it always matches the chats. */}
        <View style={[s.preview, { backgroundColor: colors.chatBackground }]} accessibilityLabel="Chat preview">
          <DateSeparator label="Today" />
          {PREVIEW.map(m => (
            <MessageBubble key={m.id} isOutgoing={m.out} text={m.text} time={m.time} status={m.out ? m.status : undefined} />
          ))}
        </View>

        <View style={s.card}>
          <SectionHeader title="Color theme" />
          <View style={s.themeRow}>
            {THEMES.map(t => {
              const selected = appearance.theme === t.mode;
              const p = buildPalette(t.mode, appearance.accent); // mini preview in that theme
              return (
                <Pressable
                  key={t.mode}
                  onPress={() => set({ theme: t.mode })}
                  style={[s.themeCard, { borderColor: selected ? colors.accent : colors.separator }]}
                  accessibilityRole="radio"
                  aria-checked={selected}
                  accessibilityLabel={`${t.label} theme`}
                >
                  <View style={[s.themeSample, { backgroundColor: p.chatBackground }]}>
                    <View style={[s.sampleIn, { backgroundColor: p.bubbleIn }]} />
                    <View style={[s.sampleOut, { backgroundColor: p.bubbleOut }]} />
                  </View>
                  <View style={s.themeLabelRow}>
                    <MaterialCommunityIcons
                      name={selected ? 'radiobox-marked' : 'radiobox-blank'}
                      size={20}
                      color={selected ? colors.accent : colors.icon}
                    />
                    <Text style={s.themeLabel}>{t.label}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={s.card}>
          <SectionHeader title="Accent color" />
          <View style={s.swatches}>
            {ACCENT_NAMES.map((name: AccentName) => {
              const selected = appearance.accent === name;
              const swatch = buildPalette(appearance.theme, name).accent; // the colour as it will look now
              return (
                <Pressable
                  key={name}
                  onPress={() => set({ accent: name })}
                  style={[s.swatchRing, { borderColor: selected ? swatch : 'transparent' }]}
                  hitSlop={4}
                  accessibilityRole="radio"
                  aria-checked={selected}
                  accessibilityLabel={`${ACCENT_LABELS[name]} accent`}
                >
                  <View style={[s.swatch, { backgroundColor: swatch }]}>
                    {selected ? <MaterialCommunityIcons name="check" size={22} color={colors.textOnAccent} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
          <Text style={s.hint}>{ACCENT_LABELS[appearance.accent]} — used for buttons, links, switches, selections and your message bubbles.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    screen: { flex: 1 },
    preview: { paddingVertical: spacing(3), marginTop: spacing(2.5) },
    card: { backgroundColor: colors.surface, marginTop: spacing(2.5), paddingBottom: spacing(3) },
    firstCard: { marginTop: 0 },
    sizeTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing(4), paddingTop: spacing(3.5), paddingBottom: spacing(1) },
    // Fixed sizes on purpose (see above); everything else on the screen follows the text size.
    sizeTitle: { color: colors.accentText, fontSize: 15, fontWeight: weights.medium },
    value: { color: colors.accentText, fontSize: 15, fontWeight: weights.medium },
    hint: { color: colors.textSecondary, fontSize: font('small'), paddingHorizontal: spacing(4), marginTop: spacing(1) },
    themeRow: { flexDirection: 'row', gap: spacing(3), paddingHorizontal: spacing(4), paddingTop: spacing(1) },
    themeCard: { flex: 1, borderWidth: 2, borderRadius: 12, overflow: 'hidden' },
    themeSample: { height: 72, padding: spacing(2), justifyContent: 'center', gap: spacing(1.5) },
    sampleIn: { width: '60%', height: 16, borderRadius: 8 },
    sampleOut: { width: '55%', height: 16, borderRadius: 8, alignSelf: 'flex-end' },
    themeLabelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing(2.5), gap: spacing(1.5) },
    themeLabel: { color: colors.text, fontSize: font('body') },
    swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing(3), paddingHorizontal: spacing(4), paddingVertical: spacing(2) },
    swatchRing: { width: 52, height: 52, borderRadius: 26, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
    swatch: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  });
}
