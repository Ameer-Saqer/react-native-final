# Student testing, feedback and decisions

This file records what the student (Ameer Saqer) contributed **besides writing code**: the
requirements and decisions, the manual testing on a real phone, and the bugs found that way.
It lists only things that actually happened during development. The student made **no manual
code edits** that need recording so far (see [`01-message-bubble/changes.md`](01-message-bubble/changes.md)).

## How the work was organised

- The project was planned with the AI first (analysis only, no code), then built in phases
  (0 setup, 1 foundation, 2 sign-in, 3 chat list and discovery, 4 private chats and media,
  5 groups, 6 channels, 7 settings and appearance, 8A persistence and polish).
- For every phase the **student wrote the requirements**, and the AI was told to stop after the
  phase. The next phase started only after the student tested it and approved it.
- The student set the main rules, for example: all 20 screens are mandatory, no placeholder screens
  counted as done, no fake navigation, fictional data only, no backend, do not run
  `npm audit fix --force`, do not claim a phone test passed before the student confirmed it, and
  do not fabricate prompts or outputs in this documentation.

## Manual testing on a Samsung Android phone (Expo Go)

| Phase | What the student tested | Result reported by the student |
|---|---|---|
| 0 | App runs on the phone; Node v24.13.0, npm 11.6.2; `npm install`, type-check, Android export | Passed (expo-doctor had a network problem at that time) |
| 1 | Component gallery: taps, drawer, floating button, composer, message bubbles | Found bugs (see below); fixes then confirmed on the phone |
| 2 | Sign-in screens | 12 manual checks passed |
| 3 | Chat List, Search, Contacts, New Message | 12 manual checks passed |
| 4 | Private chat, profile, shared media, media viewer | Passed |
| 5 | Groups, plus Private Chat regression checks | 25 manual checks passed |
| 6 | Channels | Passed, after the student solved an Expo Go connection problem (tunnel mode / `@expo/ngrok`) |
| 7 | Settings and Chat Appearance | Passed |
| 8A | Persistence and Reset Demo Data on the phone; on the Windows laptop: `npx expo-doctor` **20/20**, `npx expo install --check` up to date, `npm test` **267/267**, TypeScript **0 errors** | Passed |

## Bugs the student found on the phone

| Phase | What the student reported | What was done |
|---|---|---|
| 1 | Tapping a chat in the gallery seemed stuck; side-menu options did nothing | The gallery taps had empty handlers and the drawer ran the action while closing. Taps now show what they will open, and the drawer runs the item after it has closed |
| 1 | Floating button overlapped content; the composer sat too close to the system navigation bar | Safe-area insets added |
| 1 | The floating pencil button had an odd shape | Rebuilt as two layers (shadow + clipped ripple) |
| 1 | **Message text overlapped the timestamp** | Fixed with a wrapping flex row — see [revision 1](01-message-bubble/revision-1-timestamp-overlap.md) |
| 1 | Header text appeared to flicker | Investigated: the header did not re-render in a browser test, and the cause could not be reproduced without the phone. No speculative change was made; later phone tests were approved without this issue being reported again |

## Decisions and requests from the student

- Telegram for Android as the visual reference; typed React Navigation; Context + `useReducer`.
- Demo verification code `12345`; Palestine (+970) as the default country, and **+972** added on request.
- Light and dark themes, several accents and adjustable text size (Chat Appearance).
- Local persistence with AsyncStorage and a **Reset Demo Data** option (Phase 8A).
- Keep the original paper-plane illustration until an authorized Telegram logo asset is supplied, and
  label the app as an unofficial educational prototype. Before publishing, the student **supplied the
  official Telegram logo** (`assets/brand/telegram-logo.png`); it now appears on the Welcome screen as a
  labelled platform reference, with the disclaimer kept visible.

## AI-generated code vs student contributions

| | AI (Claude) | Student |
|---|---|---|
| Source code in `src/`, `tests/`, `App.tsx` | Generated, phase by phase, on the student's request | Reviewed and tested; no manual edits recorded |
| Requirements, scope, rules and approvals | Proposed plans when asked | Wrote the requirements, chose between options, approved each phase |
| Testing | Automated tests, type-check, Android export, browser checks | Manual testing on a real Samsung phone and the Windows laptop |
| Bug discovery | Contrast, layout and wording issues found in automated/browser checks (listed in [ai-generated-changes.md](ai-generated-changes.md)) | Interaction and layout bugs found on the phone (table above) |
| Documentation | Drafted this folder and the README | Supplied the facts (test results, decisions); this folder must stay true |
