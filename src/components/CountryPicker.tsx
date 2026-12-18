import { useMemo, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, View } from 'react-native';
import type { Country } from '../data/countries';
import { useAppTheme } from '../theme/ThemeContext';
import ChatHeader from './ChatHeader';
import ListRow from './ListRow';
import SearchBar from './SearchBar';

interface CountryPickerProps {
  visible: boolean;
  countries: Country[];
  selectedCode?: string;
  onSelect: (country: Country) => void;
  onClose: () => void;
}

/** Full-screen country list with search. Returns the chosen country through onSelect. */
export default function CountryPicker({ visible, countries, selectedCode, onSelect, onClose }: CountryPickerProps) {
  const { colors, font } = useAppTheme();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q === '') return countries;
    return countries.filter(c => c.name.toLowerCase().includes(q) || c.dialCode.includes(q));
  }, [countries, query]);

  const close = () => {
    setQuery('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close}>
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ChatHeader title="Choose a country" onBack={close} />
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search" />
        <FlatList
          data={filtered}
          keyExtractor={item => item.code}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <ListRow
              left={<Text style={{ fontSize: font('header') }}>{item.flag}</Text>}
              title={item.name}
              value={item.dialCode}
              titleColor={item.code === selectedCode ? 'accent' : 'normal'}
              onPress={() => {
                setQuery('');
                onSelect(item);
              }}
            />
          )}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No countries found</Text>}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  empty: { textAlign: 'center', marginTop: 32 },
});
