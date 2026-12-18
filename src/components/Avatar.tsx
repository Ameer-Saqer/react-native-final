import { Image, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ImageKey } from '../types/models';
import { mediaSources } from '../data/mediaSources';
import { useAppTheme } from '../theme/ThemeContext';
import { hashString, initials } from '../utils/names';

interface AvatarProps {
  name: string; // used for initials
  seed: string; // usually the user or chat id: same seed -> same colour everywhere
  size?: number;
  imageKey?: ImageKey;
  online?: boolean; // small dot at the bottom-right
  icon?: keyof typeof MaterialCommunityIcons.glyphMap; // e.g. 'bookmark' instead of initials
}

/** Round photo, or Telegram-style coloured circle with initials. */
export default function Avatar({ name, seed, size = 54, imageKey, online = false, icon }: AvatarProps) {
  const { colors } = useAppTheme();
  const background = colors.avatarColors[hashString(seed) % colors.avatarColors.length];
  const round = { width: size, height: size, borderRadius: size / 2 };
  const dot = Math.max(10, size * 0.26);

  return (
    <View style={round}>
      {imageKey ? (
        <Image source={mediaSources[imageKey]} style={round} accessibilityIgnoresInvertColors />
      ) : (
        <View style={[round, styles.center, { backgroundColor: background }]}>
          {icon ? (
            <MaterialCommunityIcons name={icon} size={size * 0.5} color={colors.textOnAccent} />
          ) : (
            <Text style={[styles.initials, { fontSize: size * 0.38, color: colors.textOnAccent }]}>{initials(name)}</Text>
          )}
        </View>
      )}
      {online && (
        <View
          style={[
            styles.dot,
            { width: dot, height: dot, borderRadius: dot / 2, backgroundColor: colors.online, borderColor: colors.background },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontWeight: '600' },
  dot: { position: 'absolute', right: 0, bottom: 0, borderWidth: 2 },
});
