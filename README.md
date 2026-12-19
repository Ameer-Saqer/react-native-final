# Telegram React Native Final Project

A university course project that recreates **20 Telegram for Android screens** with
React Native, using fictional users, local sample data and simulated sign-in.
There is no backend and no connection to Telegram servers.

> **Status:** Phase 6 (Channels). Screens 1–18 are built. Settings still opens a clearly labelled **temporary development route**; it is not an assignment screen.
> Running the app currently opens a temporary **component gallery** screen.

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

### Useful commands

| Command | What it does |
|---|---|
| `npx expo start` | Start Metro and show the QR code |
| `r` (in the Expo terminal) | Reload the app |
| `npm run typecheck` | Type-check the whole project (`tsc --noEmit`) |
| `npm test` | Run all unit tests (191 checks) |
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
  components/                23 reusable, theme-aware components (incl. ConversationView, ChatTimeline, ContactList, ReactionPicker)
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
  store/timeline.ts          Message rows (date pills, bubble groups), photo order for the viewer, contact lookup
  hooks/useKeyboardVisible.ts  Keyboard open/closed (composer spacing)
  screens/dev/               TemporaryRouteScreen (later-phase routes) and the old component gallery (not reachable)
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
| 19 | Settings | Planned |
| 20 | Chat Appearance | Planned |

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

## Temporary development routes

These routes already have their final names and parameters, but open `TemporaryRouteScreen`
(red dashed "TEMPORARY DEVELOPMENT ROUTE" card showing the route and its IDs) until they are built.
They are **not** completed assignment screens.

| Route | Params | Real screen | Phase |
|---|---|---|---|
| `Settings` | none | 19 Settings | 7 |

Opening a chat or channel clears its unread count: the opened screen dispatches MARK_READ.

## Notes

- All contacts, messages, groups, channels and media are fictional and stored locally.
- The sample photos in `assets/media` were drawn for this project (no third-party images).
- Telegram is the visual reference only; this project is not affiliated with Telegram.
- The Welcome illustration is original (a generic paper-plane glyph and plain shapes), not the Telegram logo.
