import { Switch } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '../theme/ThemeContext';
import ListRow from './ListRow';

interface SwitchRowProps {
  title: string;
  subtitle?: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  value: boolean;
  onValueChange: (value: boolean) => void;
  showSeparator?: boolean;
}

/** A ListRow with a switch on the right. Tapping the whole row also toggles it. */
export default function SwitchRow({ title, subtitle, icon, value, onValueChange, showSeparator }: SwitchRowProps) {
  const { colors } = useAppTheme();
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      icon={icon}
      showSeparator={showSeparator}
      onPress={() => onValueChange(!value)}
      right={
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: colors.mutedBadge, true: colors.accent }}
          thumbColor={colors.surface}
          accessibilityLabel={title}
        />
      }
    />
  );
}
