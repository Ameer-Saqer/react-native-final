import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ImageKey } from '../types/models';
import { useAppTheme, type AppTheme } from '../theme/ThemeContext';
import Avatar from './Avatar';
import ListRow from './ListRow';

export interface SideMenuItem {
  key: string;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress: () => void;
}

interface SideMenuProps {
  visible: boolean;
  onClose: () => void;
  user: { name: string; phone: string; seed: string; imageKey?: ImageKey };
  items: SideMenuItem[];
  onToggleTheme?: () => void; // the moon/sun button in the menu header
}

const MENU_WIDTH = Math.min(320, Dimensions.get('window').width * 0.82);

/**
 * Telegram for Android drawer: slides in from the left over a dimmed background.
 * Built with Modal + Animated (no extra navigation libraries needed).
 */
export default function SideMenu({ visible, onClose, user, items, onToggleTheme }: SideMenuProps) {
  const theme = useAppTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const slide = useRef(new Animated.Value(0)).current; // 0 = hidden, 1 = open
  const [mounted, setMounted] = useState(visible);
  // The option the user tapped. It runs only after the menu has fully closed: opening a
  // screen or an Alert while the Modal is still closing can make it disappear on Android.
  const pendingAction = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (visible) setMounted(true);
    Animated.timing(slide, { toValue: visible ? 1 : 0, duration: 220, useNativeDriver: true }).start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
  }, [visible, slide]);

  // After the Modal is gone (mounted === false), run the tapped option once.
  useEffect(() => {
    if (mounted || !pendingAction.current) return;
    const action = pendingAction.current;
    pendingAction.current = null;
    const timer = setTimeout(action, 50); // small gap so the native Modal finishes dismissing
    return () => clearTimeout(timer);
  }, [mounted]);

  const translateX = slide.interpolate({ inputRange: [0, 1], outputRange: [-MENU_WIDTH, 0] });

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay, opacity: slide }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close menu" />
      </Animated.View>

      <Animated.View style={[s.panel, { transform: [{ translateX }] }]}>
        <View style={[s.top, { paddingTop: insets.top + 16 }]}>
          <View style={s.topRow}>
            <Avatar name={user.name} seed={user.seed} imageKey={user.imageKey} size={64} />
            {onToggleTheme && (
              <Pressable onPress={onToggleTheme} hitSlop={10} accessibilityRole="button" accessibilityLabel="Switch day or night theme">
                <MaterialCommunityIcons
                  name={theme.mode === 'dark' ? 'white-balance-sunny' : 'weather-night'}
                  size={24}
                  color={colors.headerText}
                />
              </Pressable>
            )}
          </View>
          <Text style={s.name}>{user.name}</Text>
          <Text style={s.phone}>{user.phone}</Text>
        </View>

        {items.map(item => (
          <ListRow
            key={item.key}
            icon={item.icon}
            title={item.label}
            showSeparator={false}
            onPress={() => {
              pendingAction.current = item.onPress; // runs after the close animation
              onClose();
            }}
          />
        ))}
      </Animated.View>
    </Modal>
  );
}

function makeStyles({ colors, font, weights, spacing }: AppTheme) {
  return StyleSheet.create({
    panel: { position: 'absolute', top: 0, bottom: 0, left: 0, width: MENU_WIDTH, backgroundColor: colors.surface, elevation: 16 },
    top: { backgroundColor: colors.header, paddingHorizontal: spacing(5), paddingBottom: spacing(4), marginBottom: spacing(2) },
    topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
    name: { color: colors.headerText, fontSize: font('body'), fontWeight: weights.medium, marginTop: spacing(4) },
    phone: { color: colors.headerSubtext, fontSize: font('secondary'), marginTop: 2 },
  });
}
