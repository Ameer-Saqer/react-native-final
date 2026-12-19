# Telegram React Native Final Project

A university course project that recreates **20 Telegram for Android screens** with React Native (Expo),
using fictional users, local sample data and a simulated sign-in.

> **Unofficial educational prototype.** This app is not affiliated with, endorsed by or connected to
> Telegram. There is no backend, no real messaging, no SMS and no connection to Telegram servers.
> All people, chats and photos are fictional.

**Status:** all 20 screens are implemented, with local persistence and a Reset Demo Data option.

---

## Quick start

| What | How |
|---|---|
| Requirements | Node.js **22.13+** or **24.3+**, npm, and the **Expo Go** app (SDK 58) on an Android phone |
| Install | `npm install` |
| Run | `npx expo start`, then scan the QR code with Expo Go |
| Sign in | Any valid number (default country Palestine +970; +972 is also listed) → verification code **`12345`** |
| Start over | Settings → **Reset Demo Data** (or see *Local persistence* below) |

```bash
npm install          # first time, and after pulling changes to package.json
npx expo start       # start Metro and show the QR code
```

### Expo Go troubleshooting

| Problem | Try |
|---|---|
| The phone cannot open the project over Wi-Fi (timeout, "could not connect") | Put the phone and laptop on the same Wi-Fi network, or use tunnel mode: `npx expo start --tunnel` |
| Tunnel mode asks to install `@expo/ngrok` | Allow it. Expo installs it globally, so the project's `package.json` does not change |
| "Incompatible SDK version" in Expo Go | Update Expo Go from the Play Store (this project uses SDK 58) |
| Old code still showing | Press `r` in the Expo terminal to reload, or `npx expo start -c` to clear the Metro cache |
| Want to start the demo from the beginning | Settings → Reset Demo Data |

During development, an Expo Go connection problem was solved with tunnel mode (`@expo/ngrok`, installed
outside the project). The project's dependencies did not change; the git-ignored `.expo/settings.json`
shows that tunnel mode was used.

### Useful commands

| Command | What it does |
|---|---|
| `npx expo start` | Start Metro and show the QR code |
| `r` (in the Expo terminal) | Reload the app |
| `npm test` | Unit tests for the store, persistence, selectors, helpers and colour contrast (267 checks) |
| `npm run typecheck` | Type-check the whole project (`tsc --noEmit`) |
| `npx expo export --platform android` | Bundle the app for Android (checks that everything compiles) |
| `npx expo install --check` / `npx expo-doctor` | Check package versions and project health (need internet) |

---

## The 20 screens

| # | Screen | File (`src/screens/…`) | Opened from | Main interactions |
|---|---|---|---|---|
| 1 | Welcome | `auth/WelcomeScreen.tsx` | App start (signed out) | Start Messaging |
| 2 | Phone Number | `auth/PhoneNumberScreen.tsx` | Welcome | Country picker (search), number validation; Continue disabled until valid |
| 3 | Verification Code | `auth/VerificationCodeScreen.tsx` | Phone Number | Code `12345`; wrong code shows an error; "Wrong number?" goes back with the number kept |
| 4 | Chat List | `main/ChatListScreen.tsx` | After sign-in | Pinned first, then newest; unread / muted / pinned; drawer; search; ✏️ button |
| 5 | Global Search | `main/GlobalSearchScreen.tsx` | Chat List 🔍 | Live search of chat names and message text; opens the chat at the matching message |
| 6 | Contacts | `main/ContactsScreen.tsx` | Drawer → Contacts | A–Z sections, live search, opens or creates the private chat (never a duplicate) |
| 7 | New Message | `main/NewMessageScreen.tsx` | ✏️ button | New Group, New Channel, contacts |
| 8 | Private Chat | `chat/PrivateChatScreen.tsx` | Chat List, Search, Contacts, New Message | Send messages, date pills, ticks, photos, jump to a search result |
| 9 | Contact Profile | `chat/ContactProfileScreen.tsx` | Private Chat header | Phone, username, bio, Notifications switch, Shared Media, Send Message |
| 10 | Shared Media | `chat/SharedMediaScreen.tsx` | Profile, Group Info, Channel Info | Media / Files / Links tabs for one chat |
| 11 | Media Viewer | `chat/MediaViewerScreen.tsx` | Photo in a chat or Shared Media | Full screen, swipe between the chat's photos, "2 of 4", sender, date, caption |
| 12 | Group Chat | `group/GroupChatScreen.tsx` | Chat List, Search, new group | Sender names and avatars, sending, photos |
| 13 | Group Information | `group/GroupInfoScreen.tsx` | Group Chat header | Description, members with owner/admin labels, Notifications, Shared Media |
| 14 | New Group: Select Members | `group/NewGroupMembersScreen.tsx` | Drawer / New Message → New Group | Check marks, removable chips, search keeps the selection |
| 15 | New Group: Group Details | `group/GroupDetailsScreen.tsx` | Select Members → Next | Name (trimmed, validated), Create once, opens the new group |
| 16 | Channel Feed | `channel/ChannelFeedScreen.tsx` | Chat List, Search, new channel | Posts with views, reactions (tap or long-press), Mute/Unmute bar |
| 17 | Channel Information | `channel/ChannelInfoScreen.tsx` | Channel Feed header | Description, subscribers, link, Notifications, Shared Media |
| 18 | New Channel | `channel/NewChannelScreen.tsx` | Drawer / New Message → New Channel | Name, multi-line description, link preview, Create once |
| 19 | Settings | `settings/SettingsScreen.tsx` | Drawer → Settings | Profile, Chat Appearance, Reset Demo Data |
| 20 | Chat Appearance | `settings/ChatAppearanceScreen.tsx` | Settings | Light/Dark, 5 accent colours, text size 85–130 %, live preview |

Android back works everywhere: after signing in you cannot go back to the sign-in screens, and after
creating a group or channel Back returns to the Chat List, not to the creation form.

---

## Local persistence and Reset Demo Data

The app remembers the demo on the phone with **AsyncStorage** (`@react-native-async-storage/async-storage`,
included in Expo Go). It keeps:

- sign-in state and the fictional phone number you entered,
- messages you sent, groups and channels you created, your reactions,
- mute / notification settings and read state,
- theme, accent colour and text size.

It never stores a verification code, passwords or any real credentials. Contacts and shared files always
come from the sample data.

**How it works.** The store (Context + `useReducer`) remains the single source of truth; storage is only a
copy. At start-up the saved copy is read once, checked and loaded (`HYDRATE`) *before* the first screen is
shown, so a signed-in user goes straight to the Chat List. After each change the state is saved (grouped,
300 ms), and saved immediately when the app goes to the background. Missing, outdated (different version)
or unreadable data starts the demo from the sample data; a readable save with a few broken items keeps
everything that is valid.

**Reset Demo Data** (Settings → Demo) asks for confirmation, removes only this app's storage key, restores
the original sample chats and default appearance, signs out and shows the Welcome screen. Use it before
recording the walkthrough video.

---

## Technology stack

| Area | Choice |
|---|---|
| Framework | Expo SDK 58 (managed workflow, runs in Expo Go), React Native 0.88, React 19 |
| Language | TypeScript (strict) |
| Navigation | React Navigation 7, native stack, fully typed `RootStackParamList` |
| State | React Context + `useReducer` (one store), pure reducer and selectors |
| Persistence | AsyncStorage 2.2.0 (version chosen by `npx expo install` for SDK 58) |
| Lists | `FlatList` / `SectionList` everywhere (virtualized, stable IDs as keys) |
| Icons | `@expo/vector-icons` (MaterialCommunityIcons) |
| Tests | Plain TypeScript tests run with Node (`npm test`), no extra test framework |

No backend, Firebase, analytics or network requests are used.

---

## Architecture

```
App.tsx
 └─ SafeAreaProvider
     └─ AppProvider (src/store/AppStore.tsx)       one store: Context + useReducer; restores and saves state
         └─ ThemeProvider (src/theme)              colours + text size from store.appearance
             └─ NavigationContainer → Stack        signed-out screens 1–3  |  signed-in screens 4–20
```

- **Store** (`src/store`): `reducer.ts` (pure; IDs and times come from the action creators in
  `actions.ts`), `selectors.ts` (everything derived: chat rows, titles, search, members, media),
  `timeline.ts` (message rows with date pills, the viewer's photo order), `persistence.ts` (pure save and
  restore with validation) and `storage.ts` (the only file that touches AsyncStorage).
- **Navigation** (`src/navigation`): typed routes; params carry IDs only. `chatRoutes.ts` opens the right
  screen for each chat type and creates private chats without duplicates.
- **Theme** (`src/theme`): `buildPalette(theme, accent)` with a contrast pass (text at least 4.5:1, icons
  and controls at least 3:1 in every theme and accent; checked by the tests); `font(name)` multiplies base
  sizes by the text-size setting. The Media Viewer is always dark on purpose.

### Reusable components (`src/components`, 24)

| Component | Used by |
|---|---|
| `ConversationView` + `ChatTimeline` + `MessageBubble` + `Composer` | Private Chat, Group Chat, Channel Feed (one implementation of sending, mark-as-read, search jump, keyboard handling, reactions) |
| `ChatHeader`, `HeaderIconButton` | Every screen with a toolbar |
| `ChatListItem`, `Avatar`, `Fab`, `SideMenu` | Chat List, drawer |
| `ContactList`, `SelectedChips` | Contacts, New Message, New Group (selection mode) |
| `ListRow`, `SectionHeader`, `SwitchRow` | Profiles, Info screens, Settings |
| `SearchBar`, `CountryPicker`, `CodeInput`, `PrimaryButton` | Search screens, sign-in |
| `ReactionPicker`, `DateSeparator`, `TextSizeSlider`, `ConfirmDialog`, `NotFound` | Channels, chats, Chat Appearance, Settings, invalid IDs |

---

## Project structure

```
App.tsx                      Providers and the navigator (signed-out / signed-in screens)
src/
  types/models.ts            Data model and all actions
  data/                      Fictional users, chats, messages, shared files, countries
  store/                     Store, reducer, actions, selectors, timeline, persistence, storage
  theme/                     Palettes (5 accents × light/dark), typography, contrast helpers
  components/                24 reusable components
  navigation/                Typed routes and chat navigation helpers
  hooks/                     useKeyboardVisible
  utils/                     Formatting, phone, names, IDs, search, files, group/channel text rules
  screens/auth|main|chat|group|channel|settings/   The 20 screens
tests/store.test.ts          Unit tests (npm test)
assets/                      App icons and the six original sample photos (assets/media)
docs/ai-usage/               AI usage documentation
```

---

## AI usage

This project was built with help from an AI assistant (Claude). The documentation is in
[`docs/ai-usage`](docs/ai-usage/README.md) and is kept honest:

- [`ai-generated-changes.md`](docs/ai-usage/ai-generated-changes.md) lists, phase by phase, which code the AI
  generated, how it was checked (automated tests, browser checks, the student's manual testing on a
  Samsung phone) and every bug that was found and fixed, with who found it.
- `01-message-bubble/` keeps an original prompt and the AI's original output file unchanged, plus a
  documented revision.
- The "Student edits" column lists only changes the student actually made by hand.

---

## Known limitations

- **Logo:** the Welcome screen shows an original paper-plane illustration. The official Telegram logo is
  not included because no authorized brand asset has been supplied.
- Simulated sign-in only: the code is always `12345`; no SMS is sent and no account is created.
- Files and links in Shared Media are shown but cannot be opened or downloaded; the Media Viewer has no
  pinch-to-zoom.
- The composer's emoji, attachment and microphone icons are decorative.
- Group and channel photos are placeholders; subscriber counts are sample numbers.
- Settings rows other than Chat Appearance and Reset Demo Data are shown under "Not available in this demo".
- Large reaction counts are shown in full (e.g. 1204) rather than as "1.2K".
- Sample message times are relative to the first launch (or the last reset).

## Notes

- All contacts, messages, groups, channels and media are fictional and stored only on the device.
- The sample photos in `assets/media` were drawn for this project (no third-party images).
- Telegram is the visual reference only.
