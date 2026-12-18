import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '../theme/ThemeContext';
import ChatHeader from './ChatHeader';

/** Shown when a screen is opened with an ID that is not in the store (never a crash). */
export default function NotFound({ title, message, onBack }: { title: string; message: string; onBack: () => void }) {
  const { colors, font } = useAppTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ChatHeader title={title} onBack={onBack} />
      <View style={styles.body}>
        <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.textSecondary} />
        <Text style={{ marginTop: 12, color: colors.textSecondary, fontSize: font('body'), textAlign: 'center' }}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
});
