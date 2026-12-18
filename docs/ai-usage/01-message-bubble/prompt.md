# Prompt: MessageBubble

| Field | Value |
|---|---|
| AI tool | Claude (Anthropic), model Claude Opus 5.5, used through the Claude app |
| Date | 17–18 December 2026 |
| Part of | Phase 1 – Foundation |
| Full prompt | [`full-phase-1-prompt.md`](./full-phase-1-prompt.md) (the complete message, unedited) |

The MessageBubble was produced from one larger Phase 1 request that also asked for
the data models, store, theme and the other components. Below is the part of that
request that describes MessageBubble, copied **word for word** from the full prompt.

---

> #### 5. Reusable UI components
>
> Implement and test the following components:
>
> - Avatar
> - ChatListItem
> - MessageBubble
> - Composer
> - ChatHeader
> - DateSeparator
> - SearchBar
> - ListRow
> - SectionHeader
> - SwitchRow
> - CodeInput
> - CountryPicker
> - SideMenu
> - Fab
>
> Important:
> Components must be reusable, properly typed, and accept data through props and callbacks through functions.
>
> The MessageBubble must support:
> - Incoming messages.
> - Outgoing messages.
> - Timestamps.
> - Sent/read indicators.
> - Optional sender name for groups.
> - Image messages.
> - Theme-aware styling.

---

Earlier in the same conversation the plan (approved before Phase 1) also set the
reference app (**Telegram for Android**) and said MessageBubble should cover
**channel posts with view counts and reactions**, which is why the output includes them.
