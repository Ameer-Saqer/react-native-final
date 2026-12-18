Phase 0 has been successfully verified.

Confirmed:
- The application runs on my Samsung phone through Expo Go.
- Node.js v24.13.0 and npm 11.6.2.
- npm install completed.
- expo-font installed.
- TypeScript check passed.
- Android export completed successfully.
- Expo Doctor encountered a network connectivity issue.

Now I approve starting **Phase 1 – Foundation**.

IMPORTANT: Work only inside the current project directory.

### Before implementation

1. Inspect the current project structure.
2. Run `npx expo install --check` and report the result.
3. Inspect the 3 moderate npm audit vulnerabilities using `npm audit`.
4. Do not run `npm audit fix --force`.
5. Confirm that generated folders such as `dist` and `node_modules` are ignored by Git.
6. Preserve the working Expo configuration.

### Phase 1 implementation

Build the complete foundation for the 20-screen Telegram application.

#### 1. TypeScript data models

Create strongly typed models for:

- User
- Chat
- PrivateChat
- GroupChat
- ChannelChat
- Message
- Reaction
- SharedItem
- Appearance
- AppState
- AppAction

Use discriminated unions for private, group, and channel chats.

Use IDs as references instead of duplicating user and chat objects.

#### 2. Local sample data

Prepare fictional sample data:

- Current user profile.
- Approximately 12 fictional contacts.
- Approximately 8 conversations.
- At least one pinned conversation.
- At least one muted conversation.
- At least one conversation with unread messages.
- One sample group with multiple members and an administrator.
- One sample channel.
- Sample incoming and outgoing messages.
- Sample images, files, and links.

Use appropriate local assets and avoid copyrighted Telegram user content.

#### 3. State management

Implement:

- AppStore / AppProvider.
- Context API.
- useReducer.
- Initial state.
- Typed actions.
- Immutable state updates.
- Selectors for retrieving chats, messages, members, and search results.

Prepare the following actions:

- SIGN_IN
- SEND_MESSAGE
- MARK_READ
- TOGGLE_MUTE
- CREATE_GROUP
- CREATE_CHANNEL
- TOGGLE_CHANNEL_NOTIFICATIONS
- TOGGLE_REACTION
- SET_APPEARANCE

Keep reducer logic predictable and testable.

#### 4. Theme system

Implement a reusable theme system supporting:

- Light theme.
- Dark theme.
- Blue, green, orange, violet, and pink accent colors.
- Adjustable text scale.

Create:
- ThemeContext or an integrated theme hook.
- palettes.ts
- typography.ts
- useAppTheme()

All components must consume the same theme source.

Avoid hardcoded colors in reusable components.

#### 5. Reusable UI components

Implement and test the following components:

- Avatar
- ChatListItem
- MessageBubble
- Composer
- ChatHeader
- DateSeparator
- SearchBar
- ListRow
- SectionHeader
- SwitchRow
- CodeInput
- CountryPicker
- SideMenu
- Fab

Important:
Components must be reusable, properly typed, and accept data through props and callbacks through functions.

The MessageBubble must support:
- Incoming messages.
- Outgoing messages.
- Timestamps.
- Sent/read indicators.
- Optional sender name for groups.
- Image messages.
- Theme-aware styling.

Do not build all 20 screens yet. These components are the foundation for later phases.

#### 6. Testing

Test the reducer and selectors.

Verify:
- Sending a message.
- Toggling group members.
- Creating groups.
- Creating channels.
- Updating appearance settings.
- Searching local data.
- Ensuring state updates are immutable.

Do not introduce unnecessary testing dependencies.

#### 7. AI documentation

The assignment requires actual AI usage documentation.

Create:
`docs/ai-usage/`

Document the actual prompt used to develop MessageBubble, its actual generated output, and the modifications made afterward.

Do not fabricate prompts or outputs.

### Quality requirements

- TypeScript strict mode.
- No unnecessary dependencies.
- No duplicated data.
- No unnecessary abstractions.
- Consistent naming conventions.
- Reusable and maintainable components.
- Preserve all existing working configuration.

### Completion checks

When Phase 1 is finished:

1. Run `npx tsc --noEmit`.
2. Run `npx expo export --platform android`.
3. Run appropriate reducer and selector tests.
4. Inspect the resulting folder structure.
5. Provide a list of every file created or modified.
6. Explain the architecture and how the components work together.
7. Identify anything not completed.

Do not start Phase 2 or implement the authentication screens.

Stop after Phase 1 and wait for my review.