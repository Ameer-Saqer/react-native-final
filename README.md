# Telegram React Native Final Project

A university course project that recreates **20 Telegram for Android screens** with
React Native, using fictional users, local sample data and simulated sign-in.
There is no backend and no connection to Telegram servers.

> **Status:** Phase 1 (foundation: data, store, theme, components). The 20 screens are built from Phase 2 onward.
> Running the app currently opens a temporary **component gallery** screen.

## Demo sign-in

| Field | Value |
|---|---|
| Phone number | Any sample number, e.g. `599 123 456` |
| Verification code | **`12345`** (fixed demo code) |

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
| `npm test` | Run the reducer and selector tests |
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
  components/                14 reusable, theme-aware components
  utils/                     Time formatting, names/initials, IDs, member selection
  navigation/types.ts        Typed route list (RootStackParamList)
  screens/dev/               Temporary component gallery (removed when screens are built)
tests/store.test.ts          Reducer and selector tests (npm test)
docs/ai-usage/               AI prompt, original output and student changes
assets/media/                Original sample photos (drawn for this project)
```

## Required screens

| No. | Screen | Status |
|---|---|---|
| 1 | Welcome | Planned |
| 2 | Phone Number | Planned |
| 3 | Verification Code | Planned |
| 4 | Chat List | Planned |
| 5 | Global Search | Planned |
| 6 | Contacts | Planned |
| 7 | New Message | Planned |
| 8 | Private Chat | Planned |
| 9 | Contact Profile | Planned |
| 10 | Shared Media | Planned |
| 11 | Media Viewer | Planned |
| 12 | Group Chat | Planned |
| 13 | Group Information | Planned |
| 14 | New Group: Select Members | Planned |
| 15 | New Group: Group Details | Planned |
| 16 | Channel Feed | Planned |
| 17 | Channel Information | Planned |
| 18 | New Channel | Planned |
| 19 | Settings | Planned |
| 20 | Chat Appearance | Planned |

## Notes

- All contacts, messages, groups, channels and media are fictional and stored locally.
- The sample photos in `assets/media` were drawn for this project (no third-party images).
- Telegram is the visual reference only; this project is not affiliated with Telegram.
