import { useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ImageKey } from '../types/models';
import { useAppTheme, type AppTheme } from '../theme/ThemeContext';
import Avatar from './Avatar';

interface ChatHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  /** Icon of the left button: the back arrow (default) or ☰, which opens the drawer on the Chat List. */
  backIcon?: 'arrow-left' | 'menu';
  /** Tapping the title area (opens profile / group info / channel info). */
  onPressTitle?: () => void;
  avatar?: { seed: string; imageKey?: ImageKey; name?: string };
  /** Icons on the right, e.g. search or a "more" menu. */
  right?: ReactNode;
}

/**
 * Telegram-style top bar used by every screen: back arrow, optional avatar, title and subtitle.
 * It draws behind the status bar using the safe-area inset.
 */
export default function ChatHeader({ title, subtitle, onBack, backIcon = 'arrow-left', onPressTitle, avatar, right }: ChatHeaderProps) {
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={[s.header, { paddingTop: insets.top }]}>
      <View style={s.bar}>
        {onBack && (
          <Pressable onPress={onBack} hitSlop={10} style={s.iconButton} accessibilityRole="button" accessibilityLabel={backIcon === 'menu' ? 'Open menu' : 'Back'}>
            <MaterialCommunityIcons name={backIcon} size={24} color={colors.headerText} />
          </Pressable>
        )}

        <Pressable
          style={[s.titleArea, !onBack && s.titleNoBack]}
          onPress={onPressTitle}
          disabled={!onPressTitle}
          accessibilityRole={onPressTitle ? 'button' : 'header'}
        >
          {avatar && <Avatar name={avatar.name ?? title} seed={avatar.seed} imageKey={avatar.imageKey} size={40} />}
          <View style={[s.texts, avatar && s.textsWithAvatar]}>
            <Text style={s.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={s.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </Pressable>

        {right ? <View style={s.right}>{right}</View> : null}
      </View>
    </View>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    header: { backgroundColor: colors.header, elevation: 3 },
    bar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(1) },
    iconButton: { padding: spacing(3) },
    titleArea: { flex: 1, flexDirection: 'row', alignItems: 'center' },
    titleNoBack: { paddingLeft: spacing(4) },
    texts: { flex: 1 },
    textsWithAvatar: { marginLeft: spacing(3) },
    title: { color: colors.headerText, fontSize: font('title') + 1, fontWeight: weights.medium },
    subtitle: { color: colors.headerSubtext, fontSize: font('small') + 1, marginTop: 1 },
    right: { flexDirection: 'row', alignItems: 'center' },
  });
}
