# Telegram React Native Final Project

A university course project that recreates **20 Telegram for Android screens** with
React Native, using fictional users, local sample data and simulated sign-in.
There is no backend and no connection to Telegram servers.

> **Status:** Phase 7 (Settings & Appearance). All **20 screens are implemented**; no temporary routes remain.
> Still outstanding before submission (Phase 8): the official Telegram logo on the Welcome screen, saving state across reloads, final polish, the narrated video and the GitHub/YouTube links.

## Demo sign-in

Sign-in is simulated on the device: no SMS is sent and there is no server.

| Step | What to do |
|---|---|
| 1. Welcome | Tap **Start Messaging** |
| 2. Phone Number | Country defaults to **Palestine (+970)**; tap the country to change it (Palestine is also listed with **+972**). Enter 7–12 digits, e.g. `599 123 456` (a leading `0` is allowed and dropped). **Continue** is disabled until the number is valid. |
| 3. Verification Code | Enter **`12345`**. Any other code shows an error and clears the boxes. **Wrong number? Edit it** (or back) returns to the Phone Number screen with the country and number kept. |

After the correct code the app opens the **Chat List** and the auth screens are removed from the navigation stack, so the Android back button cannot return to them. The sign-in is kept in memory only: reloading the app (`r` in the Expo terminal) starts again at Welcome.

## Tech stack

| Part | Choice |
|---|---|
| Framework | Expo (managed workflow), **SDK 58** |
| Language | TypeScript (`strict`) |
| UI | React Native 0.88, React 19.3 |
| Navigation | React Navigation 7, native stack, typed `RootStackParamList` |
| State | Context API + `useReducer`, typed actions, pure reducer |
| Tests | Plain assertions compiled with `tsc` and run with Node (no test library) |
| Icons | `@expo/vector-icons` |
| Reference | Telegram for Android |

## Requirements

- **Node.js 22.13+ or 24.3+** (Node 20 and 23 are not supported by Expo SDK 58). Check with `node --version`.
- **Expo Go** on an Android phone, matching **SDK 58**.
- The phone and the computer on the **same Wi-Fi** network.

## Setup and run

```bash
# 1. Install dependencies (first time only)
npm install

# 2. Start the development server
npx expo start
```

Then open **Expo Go** on the phone and scan the QR code shown in the terminal.

If the phone cannot connect over Wi-Fi:

```bash
npx expo start --tunnel
```

Tunnel mode uses `@expo/ngrok`. If Expo asks to install it, allow it (Expo installs it globally, so the
project's `package.json` does not change). During Phase 6 testing the Expo Go connection problem was
resolved this way: the project dependencies were unchanged, and `.expo/settings.json` (git-ignored)
shows tunnel mode was used. *(Exact steps to be confirmed by the student.)*

### Useful commands

| Command | What it does |
|---|---|
| `npx expo start` | Start Metro and show the QR code |
| `r` (in the Expo terminal) | Reload the app |
| `npm run typecheck` | Type-check the whole project (`tsc --noEmit`) |
| `npm test` | Run all unit tests (220 checks) |
| `npx expo install <pkg>` | Add a package with the version that matches SDK 58 |

## Project structure

```
App.tsx                      Providers (SafeArea → Store → Theme) and navigation
index.ts                     Expo entry point
src/
  types/models.ts            Data models and the AppAction union
  data/                      Fictional sample users, chats, messages, files, links, countries
  data/mediaSources.ts       Maps photo keys to the image files in assets/media
  store/
    AppStore.tsx             AppProvider (Context + useReducer), useAppState, useAppDispatch
    reducer.ts               Pure reducer (immutable updates)
    actions.ts               Action creators (make IDs and timestamps)
    selectors.ts             Derived data: chat list, titles, members, shared media, search
    initialState.ts          Builds the initial state from the sample data
  theme/
    palettes.ts              Light/dark colours and 5 accent colours
    typography.ts            Font sizes and text-scale limits
    ThemeContext.tsx         ThemeProvider and useAppTheme()
  components/                24 reusable, theme-aware components (incl. ConversationView, ChatTimeline, ContactList, TextSizeSlider)
  utils/                     Time formatting, names/initials, IDs, member selection
  utils/phone.ts             Phone-number validation/formatting and the demo code check
  utils/files.ts             File sizes, extensions and link domains for Shared Media
  utils/groupName.ts         Group-name trimming and validation
  utils/channelText.ts       Channel name and description rules
  navigation/types.ts        Typed route list (RootStackParamList)
  screens/auth/              Screens 1–3: Welcome, Phone Number, Verification Code (+ shared AuthLayout)
  navigation/chatRoutes.ts   Opening chats by type; resolving or creating a private chat (no duplicates)
  screens/main/              Screens 4–7: Chat List, Global Search, Contacts, New Message
  screens/chat/              Screens 8–11: Private Chat, Contact Profile, Shared Media, Media Viewer
  screens/group/             Screens 12–15: Group Chat, Group Info, New Group (Select Members, Group Details)
  screens/channel/           Screens 16–18: Channel Feed, Channel Info, New Channel
  screens/settings/          Screens 19–20: Settings, Chat Appearance
  store/timeline.ts          Message rows (date pills, bubble groups), photo order for the viewer, contact lookup
  hooks/useKeyboardVisible.ts  Keyboard open/closed (composer spacing)
  screens/dev/               Phase 1 component gallery (development reference only, not reachable in the app)
tests/store.test.ts          Unit tests for the store, selectors and helpers of every phase (npm test)
docs/ai-usage/               AI prompt, original output and student changes
assets/media/                Original sample photos (drawn for this project)
```

## Required screens

| No. | Screen | Status |
|---|---|---|
| 1 | Welcome | Built (Phase 2) |
| 2 | Phone Number | Built (Phase 2) |
| 3 | Verification Code | Built (Phase 2) |
| 4 | Chat List | Built (Phase 3) |
| 5 | Global Search | Built (Phase 3) |
| 6 | Contacts | Built (Phase 3) |
| 7 | New Message | Built (Phase 3) |
| 8 | Private Chat | Built (Phase 4) |
| 9 | Contact Profile | Built (Phase 4) |
| 10 | Shared Media | Built (Phase 4) |
| 11 | Media Viewer | Built (Phase 4) |
| 12 | Group Chat | Built (Phase 5) |
| 13 | Group Information | Built (Phase 5) |
| 14 | New Group: Select Members | Built (Phase 5) |
| 15 | New Group: Group Details | Built (Phase 5) |
| 16 | Channel Feed | Built (Phase 6) |
| 17 | Channel Information | Built (Phase 6) |
| 18 | New Channel | Built (Phase 6) |
| 19 | Settings | Built (Phase 7) |
| 20 | Chat Appearance | Built (Phase 7) |

## Phase 4 at a glance

- **Private Chat** reads messages straight from the store (no second copy), shows date pills, ticks and photos, sends with SEND_MESSAGE, and jumps to the message chosen in Global Search (highlighted for a moment).
- **Contact Profile** shows the photo, status, phone, @username and bio; the Notifications switch is the same `muted` flag the Chat List shows as 🔇.
- **Shared Media** has Media / Files / Links tabs for one chat ID only, with empty states; it works for any chat type.
- **Media Viewer** is always dark, keeps each photo's aspect ratio, shows sender, date, caption and "2 of 4", and swipes between the chat's photos without going past the first or last.

## Phase 5 at a glance

- **Group Chat** uses the same `ConversationView` as Private Chat (one implementation of sending, mark-as-read, search jump and keyboard handling). Other members' messages show a coloured name on the first bubble of a run and the sender's avatar beside the last one.
- **Group Info** shows the description, member count, every member with status and an **owner** / **admin** label, the Notifications switch (same `muted` flag as the Chat List) and Shared Media for this group.
- **New Group** (from the drawer or New Message): pick members with check marks and removable chips (search never changes the selection; Next stays disabled until one is picked), then name the group. The name is trimmed, whitespace-only names are refused, Create works once even on a double tap, and the new group opens directly. Back then returns to the Chat List.

## Phase 6 at a glance

- **Channel Feed** uses the same `ConversationView`/`ChatTimeline` in *broadcast* mode: every post is a left-side channel post with an 👁 view count, timestamps and date pills. Tap a reaction chip to add or remove your reaction (TOGGLE_REACTION), or long-press a post for a quick-reaction picker. You can have one reaction per post, counts never go below one, and reactions are stored on the message so they survive navigation. Subscribers get Telegram's **Mute / Unmute** bar instead of a composer; the owner of a channel created in the app can post.
- **Channel Info** shows the photo, name, full description (with its line breaks), subscriber count, the fictional `t.me/…` link, the Notifications switch and this channel's Shared Media.
- **New Channel** (from the drawer or New Message): name (trimmed, whitespace-only refused), optional multi-line description (line breaks kept), live link preview, one channel per double tap; the new feed opens directly and Back returns to the Chat List. A second channel with the same name gets `t.me/name2`.
- **Fix:** a channel stored its notification state twice (`notificationsOn` and `muted`) and only one was updated, so Channel Info and the Chat List 🔇 could disagree. Both now always change together.

## Phase 7 at a glance

- **Settings** (drawer → Settings): Telegram-style profile header and Account rows (phone number from sign-in, @username, bio) read from the one current-user record in the store; **Chat Appearance** row with a live summary ("Light · Blue · 100%"). Rows Telegram has but this app does not implement are grouped under *Not available in this demo*, dimmed and not tappable.
- **Chat Appearance**: text-size slider (85–130 %, 5 % steps, built with PanResponder — no new package), Light/Dark theme cards, five accent swatches, and a live preview made of the real `MessageBubble` with fictional messages (never added to the store). Every change applies instantly; there is no Save button.
- **Contrast**: dark-theme accents and the light orange accent were tuned so white icons on accent buttons, accent text on backgrounds and the time/ticks on outgoing bubbles all reach at least 3:1 in every theme and accent (checked by the tests). Telegram's default light blue is unchanged.
- `TemporaryRouteScreen` was removed: every route now opens its real screen.

## Appearance architecture

```
store.appearance { theme, accent, textScale }      ← the only copy (AppState)
        │  SET_APPEARANCE(patch)   ← Chat Appearance controls, drawer moon/sun button
        ▼  (reducer merges the patch; textScale is clamped to 85–130 % in 5 % steps)
ThemeProvider (src/theme/ThemeContext.tsx)
        │  buildPalette(theme, accent)  +  font(name) = base size × textScale
        ▼
useAppTheme() in every component → colors, font(), spacing(), weights
React Navigation theme ← toNavigationTheme(theme)
```

- One provider, one state: there is no second theme or text-size state anywhere.
- Each control sends only its own field, so changing the accent keeps the theme and text size.
- Fixed colours on purpose: the Media Viewer is always black; the "danger" red and the online green stay semantic.
- Not yet saved across a full app reload (Phase 8).

## Assignment coverage (end of Phase 7)

| # | Screen | File (`src/screens/…`) | Opened from | Status | Known limitations |
|---|---|---|---|---|---|
| 1 | Welcome | `auth/WelcomeScreen.tsx` | App start (signed out) | Built — **logo requirement open** | Shows an original paper-plane illustration; the official Telegram logo asset has not been added yet |
| 2 | Phone Number | `auth/PhoneNumberScreen.tsx` | Welcome → Start Messaging | Built | Simulated; no SMS |
| 3 | Verification Code | `auth/VerificationCodeScreen.tsx` | Phone Number → Continue | Built | Fixed demo code 12345 |
| 4 | Chat List | `main/ChatListScreen.tsx` | After sign-in | Built | — |
| 5 | Global Search | `main/GlobalSearchScreen.tsx` | Chat List 🔍 | Built | — |
| 6 | Contacts | `main/ContactsScreen.tsx` | Drawer → Contacts | Built | No "add contact" |
| 7 | New Message | `main/NewMessageScreen.tsx` | Chat List ✏️ | Built | — |
| 8 | Private Chat | `chat/PrivateChatScreen.tsx` | Chat List, Search, Contacts, New Message | Built | Composer emoji/attach/mic icons are decorative |
| 9 | Contact Profile | `chat/ContactProfileScreen.tsx` | Private Chat header | Built | No calls (out of scope) |
| 10 | Shared Media | `chat/SharedMediaScreen.tsx` | Contact Profile, Group Info, Channel Info | Built | Files and links are shown, not opened |
| 11 | Media Viewer | `chat/MediaViewerScreen.tsx` | Chat photo, Shared Media | Built | No pinch-to-zoom |
| 12 | Group Chat | `group/GroupChatScreen.tsx` | Chat List, Search, new group | Built | — |
| 13 | Group Information | `group/GroupInfoScreen.tsx` | Group Chat header | Built | Member rows are not tappable |
| 14 | New Group: Select Members | `group/NewGroupMembersScreen.tsx` | Drawer / New Message → New Group | Built | — |
| 15 | New Group: Group Details | `group/GroupDetailsScreen.tsx` | Select Members → Next | Built | Photo is a placeholder |
| 16 | Channel Feed | `channel/ChannelFeedScreen.tsx` | Chat List, Search, new channel | Built | Subscriber counts are sample numbers |
| 17 | Channel Information | `channel/ChannelInfoScreen.tsx` | Channel Feed header | Built | — |
| 18 | New Channel | `channel/NewChannelScreen.tsx` | Drawer / New Message → New Channel | Built | Photo is a placeholder |
| 19 | Settings | `settings/SettingsScreen.tsx` | Drawer → Settings | Built | Other categories are illustrative and marked "Not available in this demo" |
| 20 | Chat Appearance | `settings/ChatAppearanceScreen.tsx` | Settings → Chat Appearance | Built | Choices are not saved across a full reload yet |

Opening a chat or channel clears its unread count: the opened screen dispatches MARK_READ.

## Notes

- All contacts, messages, groups, channels and media are fictional and stored locally.
- The sample photos in `assets/media` were drawn for this project (no third-party images).
- Telegram is the visual reference only; this project is not affiliated with Telegram.
- The Welcome screen currently shows an original paper-plane illustration. The assignment asks for the Telegram logo; it will be added from an official asset placed at `assets/brand/telegram-logo.png` (not drawn by the AI).
