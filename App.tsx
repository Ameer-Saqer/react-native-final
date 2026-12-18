import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import type { RootStackParamList } from './src/navigation/types';
import { AppProvider, useAppState } from './src/store/AppStore';
import { ThemeProvider, toNavigationTheme, useAppTheme } from './src/theme/ThemeContext';
import ComponentGalleryScreen from './src/screens/dev/ComponentGalleryScreen';
import WelcomeScreen from './src/screens/auth/WelcomeScreen';
import PhoneNumberScreen from './src/screens/auth/PhoneNumberScreen';
import VerificationCodeScreen from './src/screens/auth/VerificationCodeScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Needs the theme, so it lives inside <ThemeProvider>.
// Auth gating: only one group of screens exists at a time. When SIGN_IN sets isSignedIn,
// React Navigation removes the auth screens, so Android back cannot return to them.
function RootNavigator() {
  const theme = useAppTheme();
  const { isSignedIn } = useAppState().auth;
  return (
    <NavigationContainer theme={toNavigationTheme(theme)}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isSignedIn ? (
          // TEMPORARY destination until the Chat List (Phase 3); not an assignment screen.
          <Stack.Screen name="ComponentGallery" component={ComponentGalleryScreen} />
        ) : (
          <Stack.Group>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="PhoneNumber" component={PhoneNumberScreen} />
            <Stack.Screen name="VerificationCode" component={VerificationCodeScreen} />
          </Stack.Group>
        )}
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
