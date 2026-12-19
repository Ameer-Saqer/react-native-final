import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import type { RootStackParamList } from './src/navigation/types';
import { AppProvider, useAppState } from './src/store/AppStore';
import { ThemeProvider, toNavigationTheme, useAppTheme } from './src/theme/ThemeContext';
import ChatListScreen from './src/screens/main/ChatListScreen';
import GlobalSearchScreen from './src/screens/main/GlobalSearchScreen';
import ContactsScreen from './src/screens/main/ContactsScreen';
import NewMessageScreen from './src/screens/main/NewMessageScreen';
import PrivateChatScreen from './src/screens/chat/PrivateChatScreen';
import ContactProfileScreen from './src/screens/chat/ContactProfileScreen';
import SharedMediaScreen from './src/screens/chat/SharedMediaScreen';
import MediaViewerScreen from './src/screens/chat/MediaViewerScreen';
import GroupChatScreen from './src/screens/group/GroupChatScreen';
import GroupInfoScreen from './src/screens/group/GroupInfoScreen';
import NewGroupMembersScreen from './src/screens/group/NewGroupMembersScreen';
import GroupDetailsScreen from './src/screens/group/GroupDetailsScreen';
import ChannelFeedScreen from './src/screens/channel/ChannelFeedScreen';
import ChannelInfoScreen from './src/screens/channel/ChannelInfoScreen';
import NewChannelScreen from './src/screens/channel/NewChannelScreen';
import SettingsScreen from './src/screens/settings/SettingsScreen';
import ChatAppearanceScreen from './src/screens/settings/ChatAppearanceScreen';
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
          <Stack.Group>
            {/* Screens 4–7 (Phase 3). The Chat List is the first screen after sign-in. */}
            <Stack.Screen name="ChatList" component={ChatListScreen} />
            <Stack.Screen name="GlobalSearch" component={GlobalSearchScreen} />
            <Stack.Screen name="Contacts" component={ContactsScreen} />
            <Stack.Screen name="NewMessage" component={NewMessageScreen} />

            {/* Screens 8–11 (Phase 4). */}
            <Stack.Screen name="PrivateChat" component={PrivateChatScreen} />
            <Stack.Screen name="ContactProfile" component={ContactProfileScreen} />
            <Stack.Screen name="SharedMedia" component={SharedMediaScreen} />
            <Stack.Screen
              name="MediaViewer"
              component={MediaViewerScreen}
              options={{ animation: 'fade', contentStyle: { backgroundColor: '#000000' } }}
            />

            {/* Screens 12–15 (Phase 5). */}
            <Stack.Screen name="GroupChat" component={GroupChatScreen} />
            <Stack.Screen name="GroupInfo" component={GroupInfoScreen} />
            <Stack.Screen name="NewGroupMembers" component={NewGroupMembersScreen} />
            <Stack.Screen name="GroupDetails" component={GroupDetailsScreen} />

            {/* Screens 16–18 (Phase 6). */}
            <Stack.Screen name="ChannelFeed" component={ChannelFeedScreen} />
            <Stack.Screen name="ChannelInfo" component={ChannelInfoScreen} />
            <Stack.Screen name="NewChannel" component={NewChannelScreen} />

            {/* Screens 19–20 (Phase 7). All 20 screens are real; no temporary routes remain. */}
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="ChatAppearance" component={ChatAppearanceScreen} />
          </Stack.Group>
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
