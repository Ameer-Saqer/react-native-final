import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import type { RootStackParamList } from './src/navigation/types';
import { AppProvider } from './src/store/AppStore';
import { ThemeProvider, toNavigationTheme, useAppTheme } from './src/theme/ThemeContext';
import ComponentGalleryScreen from './src/screens/dev/ComponentGalleryScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Needs the theme, so it lives inside <ThemeProvider>.
function RootNavigator() {
  const theme = useAppTheme();
  return (
    <NavigationContainer theme={toNavigationTheme(theme)}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ComponentGallery" component={ComponentGalleryScreen} />
      </Stack.Navigator>
      <StatusBar style="light" />
    </NavigationContainer>
  );
}

// Order matters: the theme reads appearance settings from the store.
export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <ThemeProvider>
          <RootNavigator />
        </ThemeProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
