# Telegram React Native Final Project

**An unofficial educational Android messaging UI prototype**: 20 interconnected React Native screens
modelled on Telegram for Android, with simulated sign-in, local data persistence, customizable
appearance and AI-assisted development.

> **Disclaimer — unofficial educational prototype.** This is a university course project. It is not
> affiliated with, endorsed by or connected to Telegram. It has no backend, sends no real messages or
> SMS, and never contacts Telegram servers. Every person, chat, phone number and photo in it is fictional.

| | |
|---|---|
| Course | React Native — final project (university course) |
| Student | Ameer Saqer |
| Platform | Android, through **Expo Go** (Expo SDK 58) |
| Demo verification code | **`12345`** |

---

## Contents

1. [Overview](#overview)
2. [The 20 screens](#the-20-screens)
3. [Main features](#main-features)
4. [Getting started](#getting-started)
5. [Expo Go and network troubleshooting](#expo-go-and-network-troubleshooting)
6. [Local data persistence and Reset Demo Data](#local-data-persistence-and-reset-demo-data)
7. [Technology stack](#technology-stack)
8. [Architecture and folder structure](#architecture-and-folder-structure)
9. [Testing](#testing)
10. [AI-assisted development](#ai-assisted-development)
11. [Differences from the assignment and known limitations](#differences-from-the-assignment-and-known-limitations)
12. [Assets and the Telegram logo](#assets-and-the-telegram-logo)

---

## Overview

The assignment was to recreate 20 Telegram for Android screens in React Native, connect them with
navigation and working local interactions, and document the use of an AI tool. This project does that
with fictional local data only. It follows Telegram's layout and patterns closely (blue toolbar, drawer,
floating pencil button, message bubbles, info screens), but it is **not an exact reproduction**: it uses
icons from an open icon set, original sample photos, its own app icon and simplified features where the
real ones would need a server. The official Telegram logo appears only on the Welcome screen, labelled as a
platform reference (see [Assets and the Telegram logo](#assets-and-the-telegram-logo)).

---

## The 20 screens

| # | Screen | File (`src/screens/…`) | Opened from | What you can do |
|---|---|---|---|---|
| 1 | Welcome | `auth/WelcomeScreen.tsx` | App start (signed out) | Telegram logo shown as a labelled reference, the unofficial-prototype disclaimer, Start Messaging |
| 2 | Phone Number | `auth/PhoneNumberScreen.tsx` | Welcome | Pick a country (searchable), type a number; Continue is enabled only for a valid number |
| 3 | Verification Code | `auth/VerificationCodeScreen.tsx` | Phone Number | Enter `12345`; a wrong code shows an error; "Wrong number?" goes back with the number kept |
| 4 | Chat List | `main/ChatListScreen.tsx` | After sign-in | Pinned chats first, then newest; unread badges, muted 🔇 and pinned 📌; drawer; search; ✏️ button |
| 5 | Global Search | `main/GlobalSearchScreen.tsx` | Chat List 🔍 | Live, case-insensitive search of chat names and message text; opens the chat at the matching message |
| 6 | Contacts | `main/ContactsScreen.tsx` | Drawer → Contacts | A–Z sections, live search; opens the private chat or creates it (never a duplicate) |
| 7 | New Message | `main/NewMessageScreen.tsx` | ✏️ button | New Group, New Channel, or pick a contact |
| 8 | Private Chat | `chat/PrivateChatScreen.tsx` | Chat List, Search, Contacts, New Message | Send messages; date pills, read ticks, photos; jump to a search result |
| 9 | Contact Profile | `chat/ContactProfileScreen.tsx` | Private Chat header | Phone, username, bio; Notifications switch; Shared Media; Send Message |
| 10 | Shared Media | `chat/SharedMediaScreen.tsx` | Contact Profile, Group Info, Channel Info | Media / Files / Links tabs for one conversation |
| 11 | Media Viewer | `chat/MediaViewerScreen.tsx` | A photo in a chat or in Shared Media | Full screen; swipe between the conversation's photos; "2 of 4"; sender, date and caption |
| 12 | Group Chat | `group/GroupChatScreen.tsx` | Chat List, Search, a new group | Messages from several members with names and avatars; send messages and view photos |
| 13 | Group Information | `group/GroupInfoScreen.tsx` | Group Chat header | Description, member list with owner/admin labels, Notifications, Shared Media |
| 14 | New Group: Select Members | `group/NewGroupMembersScreen.tsx` | Drawer or New Message → New Group | Select with check marks and removable chips; search keeps the selection; Next needs at least one member |
| 15 | New Group: Group Details | `group/GroupDetailsScreen.tsx` | Select Members → Next | Name the group (trimmed, cannot be blank); Create works once; the new group opens |
| 16 | Channel Feed | `channel/ChannelFeedScreen.tsx` | Chat List, Search, a new channel | Posts with view counts; tap or long-press to react; Mute / Unmute bar for subscribers |
| 17 | Channel Information | `channel/ChannelInfoScreen.tsx` | Channel Feed header | Full description, subscriber count, public link, Notifications, Shared Media |
| 18 | New Channel | `channel/NewChannelScreen.tsx` | Drawer or New Message → New Channel | Name, optional multi-line description, link preview; Create works once; the new channel opens |
| 19 | Settings | `settings/SettingsScreen.tsx` | Drawer → Settings | Your profile, Chat Appearance, Reset Demo Data |
| 20 | Chat Appearance | `settings/ChatAppearanceScreen.tsx` | Settings → Chat Appearance | Light/Dark, 5 accent colours, text size 85–130 % with a live preview |

**Navigation.** All routes are typed. Android Back works everywhere: after sign-in you cannot return to
the sign-in screens, and after creating a group or channel Back goes to the Chat List, not to the form.

---

## Main features

- **Simulated sign-in** with country picker (Palestine +970 by default, +972 also listed) and code `12345`.
- **One shared store** for all data: a message you send appears at once in the chat, the Chat List
  preview and order, and the search results.
- **Private chats, groups and channels** with unread counts, mark-as-read on opening, mute/notification
  switches that stay in sync with the Chat List, and shared media per conversation.
- **Creating groups and channels** with validation (trimmed names, at least one member, no double creation).
- **Channel reactions**: one reaction per user per post; counts update immediately and never go negative.
- **Media Viewer** with swipe between photos and a position indicator.
- **Appearance**: light and dark themes, five accent colours and text size, applied instantly to every
  screen. Colours meet WCAG contrast (text ≥ 4.5:1, controls ≥ 3:1) in every theme and accent.
- **Local persistence** across app restarts, and **Reset Demo Data** to start the demo again.

---

## Getting started

### Prerequisites

- **Node.js 22.13 or newer** (or 24.3+) and npm — tested with Node v24.13.0 and npm 11.6.2 on Windows.
- **Expo Go** on an Android phone, for **SDK 58** (from the Google Play Store).
- The phone and the computer on the same Wi-Fi network (or use tunnel mode, below).

### Install and run

```bash
git clone https://github.com/<your-account>/telegram-react-native-final.git
cd telegram-react-native-final
npm install
npx expo start
```

1. A QR code appears in the terminal.
2. Open **Expo Go** on the phone and scan it.
3. Tap **Start Messaging**, enter any valid number (e.g. `599 123 456`), tap **Continue**, enter **`12345`**.

| Key in the Expo terminal | Action |
|---|---|
| `r` | Reload the app |
| `j` | Open the debugger |
| `Ctrl + C` | Stop the server |

---

## Expo Go and network troubleshooting

| Problem | Try |
|---|---|
| Expo Go cannot connect (timeout, "could not connect to the server") | Make sure the phone and computer use the same Wi-Fi; or start with **`npx expo start --tunnel`** |
| Tunnel mode asks to install `@expo/ngrok` | Allow it. Expo installs it globally, so the project's `package.json` does not change |
| Windows Firewall blocks Metro | Allow Node.js on private networks when Windows asks, or use tunnel mode |
| "Incompatible SDK version" in Expo Go | Update Expo Go (this project uses SDK 58) |
| The app still shows old code | Press `r`, or restart with `npx expo start -c` to clear the cache |
| `npx expo-doctor` or `npx expo install --check` report network errors | They need internet access to Expo's servers; run them again on a working connection |

During development an Expo Go connection problem was solved with tunnel mode (`@expo/ngrok`, installed
outside the project); the project's dependencies did not change.

---

## Local data persistence and Reset Demo Data

The app saves the demo on the phone with **AsyncStorage** (`@react-native-async-storage/async-storage`
2.2.0, included in Expo Go). It keeps:

- the sign-in state and the fictional phone number you entered,
- messages you sent, groups and channels you created, and your reactions,
- mute / notification settings and read state,
- theme, accent colour and text size.

It never stores the verification code, passwords or real credentials. Contacts and shared files always come
from the sample data.

**How it works.** The store (React Context + `useReducer`) stays the single source of truth; storage is only
a copy. At start-up the saved copy is read once, checked and loaded **before** the first screen appears,
so a signed-in user goes straight to the Chat List. Changes are saved shortly after they happen and
immediately when the app goes to the background. Missing, outdated or unreadable data starts the demo from
the sample data; a partly damaged save keeps everything that is still valid.

### Reset Demo Data

**Settings → Demo → Reset Demo Data** → confirm **Reset**.
This removes only this app's saved data, restores the original sample chats and the default appearance
(Light, Blue, 100 %), signs out and shows the Welcome screen. Use it before recording a walkthrough.

---

## Technology stack

| Area | Choice |
|---|---|
| Framework | Expo SDK 58 (managed workflow), React Native 0.88, React 19 |
| Language | TypeScript (strict mode) |
| Navigation | React Navigation 7, native stack, fully typed `RootStackParamList` |
| State | React Context + `useReducer` (one store), pure reducer and selectors |
| Persistence | AsyncStorage 2.2.0 |
| Lists | `FlatList` / `SectionList` (virtualized, stable IDs as keys) |
| Icons | `@expo/vector-icons` (MaterialCommunityIcons) |
| Tests | Plain TypeScript tests run with Node (`npm test`); no extra test framework |

No backend, Firebase, analytics or network requests are used.

---

## Architecture and folder structure

```
App.tsx
 └─ SafeAreaProvider
     └─ AppProvider (src/store/AppStore.tsx)      one store; restores and saves the demo state
         └─ ThemeProvider (src/theme)             colours and text size from store.appearance
             └─ NavigationContainer → Stack       signed out: screens 1–3   |   signed in: screens 4–20
```

- **Store** (`src/store`): `reducer.ts` is pure (IDs and times come from the action creators in
  `actions.ts`); `selectors.ts` derives everything shown (chat rows, titles, search, members, media);
  `timeline.ts` builds message rows with date pills; `persistence.ts` saves and validates; `storage.ts` is
  the only file that touches AsyncStorage.
- **Navigation** (`src/navigation`): typed routes whose params carry IDs only; `chatRoutes.ts` opens the
  right screen for each chat type and creates private chats without duplicates.
- **Theme** (`src/theme`): `buildPalette(theme, accent)` plus a contrast pass; `font(name)` scales every
  size by the text-size setting. The Media Viewer is always dark on purpose.

### Reusable components (`src/components`, 24)

| Component | Used by |
|---|---|
| `ConversationView`, `ChatTimeline`, `MessageBubble`, `Composer` | Private Chat, Group Chat and Channel Feed share one implementation of sending, mark-as-read, search jump, keyboard handling and reactions |
| `ChatHeader`, `HeaderIconButton` | Every screen with a toolbar |
| `ChatListItem`, `Avatar`, `Fab`, `SideMenu` | Chat List and drawer |
| `ContactList`, `SelectedChips` | Contacts, New Message, New Group |
| `ListRow`, `SectionHeader`, `SwitchRow` | Profiles, info screens, Settings |
| `SearchBar`, `CountryPicker`, `CodeInput`, `PrimaryButton` | Search and sign-in |
| `ReactionPicker`, `DateSeparator`, `TextSizeSlider`, `ConfirmDialog`, `NotFound` | Channels, chats, Chat Appearance, Settings, invalid IDs |

### Folder structure

```
App.tsx                      Providers and the navigator
src/
  types/models.ts            Data model and all actions
  data/                      Fictional users, chats, messages, shared files, countries
  store/                     Store, reducer, actions, selectors, timeline, persistence, storage
  theme/                     Palettes (5 accents × light/dark), typography, contrast helpers
  components/                24 reusable components
  navigation/                Typed routes and chat navigation helpers
  hooks/                     useKeyboardVisible
  utils/                     Formatting, phone, names, IDs, search, files, group/channel text rules
  screens/                   auth/ main/ chat/ group/ channel/ settings/  — the 20 screens
tests/store.test.ts          Unit tests
assets/                      App icons and six original sample photos (assets/media)
docs/ai-usage/               AI usage documentation
```

---

## Testing

| Command | What it checks |
|---|---|
| `npm test` | 267 unit tests: reducer actions, selectors, search, contacts, group and channel creation, reactions, appearance, colour contrast for every theme × accent, saving/restoring and Reset Demo Data |
| `npx tsc --noEmit` (or `npm run typecheck`) | TypeScript type check of the whole project |
| `npx expo export --platform android` | Bundles the app for Android |
| `npx expo install --check` | Package versions match Expo SDK 58 (needs internet) |
| `npx expo-doctor` | Project health checks (needs internet) |

**Results of the final run** (Windows laptop, Phase 8A):

| Check | Result |
|---|---|
| `npm test` | 267 / 267 passed |
| `npx tsc --noEmit` | 0 errors |
| `npx expo-doctor` | 20 / 20 checks passed |
| `npx expo install --check` | Dependencies are up to date |
| `npx expo export --platform android` | Bundled successfully |
| Manual testing | All 20 screens and their interactions, persistence and Reset Demo Data, on a Samsung Android phone with Expo Go |

---

## AI-assisted development

The source code was generated with an AI assistant (Claude, by Anthropic), phase by phase, from
requirements written by the student. The student reviewed each phase, tested it on a real Samsung phone,
reported bugs, made the design decisions and approved each phase before the next one started. No manual
code edits by the student are recorded.

The full, honest record is in [`docs/ai-usage`](docs/ai-usage/README.md):

| Document | Content |
|---|---|
| [`01-message-bubble/prompt.md`](docs/ai-usage/01-message-bubble/prompt.md) and [`full-phase-1-prompt.md`](docs/ai-usage/01-message-bubble/full-phase-1-prompt.md) | A real prompt used during development, word for word |
| [`01-message-bubble/output-MessageBubble.tsx`](docs/ai-usage/01-message-bubble/output-MessageBubble.tsx) | The AI's original MessageBubble component, unchanged |
| [`01-message-bubble/revision-1-timestamp-overlap.md`](docs/ai-usage/01-message-bubble/revision-1-timestamp-overlap.md) | The bug the student found on the phone (text over the timestamp), its cause and the real diff of the fix |
| [`student-testing-and-feedback.md`](docs/ai-usage/student-testing-and-feedback.md) | The student's manual testing, bug reports and decisions, and a table separating AI work from student work |
| [`ai-generated-changes.md`](docs/ai-usage/ai-generated-changes.md) | What the AI generated in each phase, how it was checked, and every bug fixed and who found it |

---

## Differences from the assignment and known limitations

**Assignment requirements:** all 20 screens are implemented, including the Telegram logo on the Welcome
screen. The logo is used only as a labelled reference image; it is not the app's icon or name, and the app
never claims to be Telegram.

**Simplifications and limitations**

- Sign-in is simulated: the code is always `12345`, no SMS is sent and no account is created.
- Messages, groups and channels exist only on the device; nothing is sent to anyone.
- Shared files and links are listed but cannot be opened or downloaded; the Media Viewer has no pinch-to-zoom.
- The composer's emoji, attachment and microphone icons are decorative.
- Group and channel photos are placeholders; subscriber counts are sample numbers.
- In Settings, only Chat Appearance and Reset Demo Data work; the other categories are shown under
  "Not available in this demo".
- Large reaction counts are shown in full (e.g. 1204) instead of "1.2K".
- Sample message times are relative to the first launch (or the last reset).
- Tested on Android with Expo Go; iOS was not tested.

---

## Assets and the Telegram logo

| Asset | Source | Use in the app |
|---|---|---|
| `assets/brand/telegram-logo.png` (1000 × 1000 PNG, transparent background) | Official Telegram logo, supplied by the student (Telegram publishes its official logos at [telegram.org/tour/screenshots](https://telegram.org/tour/screenshots)) | Welcome screen only, at 128 × 128 with `resizeMode="contain"` (no stretching, recolouring or cropping), captioned "Telegram logo · platform reference" |
| `assets/icon.png`, `assets/android-icon-*.png`, `assets/splash-icon.png`, `assets/favicon.png` | Expo's default project template | App icon and splash (the Telegram logo is **not** used as the app icon) |
| `assets/media/photo-1.jpg` … `photo-6.jpg` | Drawn for this project | Fictional sample photos |

**Usage conditions for the Telegram logo.** Telegram's logos page lets people use its logos for things
like article illustrations, graphs and "forward to Telegram" buttons, on the condition that people
understand you are **not representing Telegram officially**. Separately, Telegram's API Terms of Service
say third-party apps built on its API **must not use the official Telegram logo for the app**, because the
Telegram brand and logo are registered trademarks. This project does not use the Telegram API and is not
distributed as an app, but to respect both rules the logo is shown only as a labelled reference in a
university exercise, the app keeps its own icon and name, and the unofficial-prototype disclaimer is shown
under it on the same screen and in Settings. Telegram and its logo are trademarks of their owner; this
project claims no rights to them. If the instructor or Telegram's terms require it, the logo can be
removed by deleting `assets/brand/` and the `TELEGRAM_LOGO` image in `WelcomeScreen.tsx`.

Sources: [Telegram Logos and App Screenshots](https://telegram.org/tour/screenshots) ·
[Telegram API Terms of Service, §2.4](https://core.telegram.org/api/terms)
