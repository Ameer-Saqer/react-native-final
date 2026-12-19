import { useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme, type AppTheme } from '../theme/ThemeContext';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Either an icon name (settings style) or any element such as an <Avatar>. */
  icon?: IconName;
  left?: ReactNode;
  /** Text on the right, e.g. "admin" or a current value. */
  value?: string;
  right?: ReactNode;
  onPress?: () => void;
  titleColor?: 'normal' | 'accent' | 'danger';
  subtitleColor?: 'normal' | 'accent';
  showSeparator?: boolean;
}

/** General row for settings, contacts, members and menus. */
export default function ListRow({
  title,
  subtitle,
  icon,
  left,
  value,
  right,
  onPress,
  titleColor = 'normal',
  subtitleColor = 'normal',
  showSeparator = true,
}: ListRowProps) {
  const theme = useAppTheme();
  const { colors } = theme;
  const s = useMemo(() => makeStyles(theme), [theme]);
  const titleTint = titleColor === 'accent' ? colors.accentText : titleColor === 'danger' ? colors.danger : colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      android_ripple={onPress ? { color: colors.separator } : undefined}
      style={s.row}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      {icon ? (
        <MaterialCommunityIcons name={icon} size={24} color={titleColor === 'accent' ? colors.accent : colors.icon} style={s.icon} />
      ) : left ? (
        <View style={s.left}>{left}</View>
      ) : null}

      <View style={[s.body, showSeparator && s.separator]}>
        <View style={s.texts}>
          <Text style={[s.title, { color: titleTint }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[s.subtitle, subtitleColor === 'accent' && { color: colors.accentText }]} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {value ? <Text style={s.value}>{value}</Text> : null}
        {right}
      </View>
    </Pressable>
  );
}

function makeStyles({ colors, font, spacing }: AppTheme) {
  return StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, paddingLeft: spacing(4) },
    icon: { width: 24, marginRight: spacing(8) },
    left: { marginRight: spacing(3) },
    body: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingVertical: spacing(2.5), paddingRight: spacing(4) },
    separator: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator },
    texts: { flex: 1 },
    title: { fontSize: font('body') },
    subtitle: { fontSize: font('small') + 1, color: colors.textSecondary, marginTop: 2 },
    value: { fontSize: font('secondary'), color: colors.textSecondary, marginLeft: spacing(2) },
  });
}
