# AI output: MessageBubble

The file [`output-MessageBubble.tsx`](./output-MessageBubble.tsx) is an **unchanged copy**
of `src/components/MessageBubble.tsx` exactly as the AI delivered it at the end of Phase 1.
Keep this copy as it is: it is the evidence of the original output. Make your own changes
in `src/components/MessageBubble.tsx` and describe them in [`changes.md`](./changes.md).

SHA-256 of the delivered output (both files were identical when delivered):
`8132af8c046b4977b52eea197a27eafacd1dec8cfba124cef4a537f1ba6dc4f1`

## What the AI produced

- **Props in, callbacks out.** Everything the bubble shows arrives as props
  (`isOutgoing`, `time`, `text`, `imageKey`, `status`, `senderName`, `views`, `reactions`).
  Actions go back through `onImagePress`, `onReactionPress` and `onLongPress`.
- **Incoming vs outgoing.** `isOutgoing` decides the side (left or right), the colour
  (`bubbleIn` / `bubbleOut`) and which corner gets the small "tail".
- **Timestamp and ticks.** The time sits at the bottom-right of the bubble. Outgoing
  messages add one tick (`sent`) or two ticks (`read`) in the theme's `readTicks` colour.
  An invisible spacer at the end of the text keeps the last line from running under the time.
- **Sender name for groups.** When `senderName` is given on an incoming message, the name
  is drawn in a colour picked from `senderSeed`, so each member keeps the same colour.
- **Images.** `imageKey` shows a photo. A photo without a caption shows the time on a dark
  pill over the image; with a caption, the time sits after the caption text.
- **Channel posts.** Optional view counter (eye icon) and reaction chips; the user's own
  reaction is highlighted with the accent colour.
- **Theme-aware.** No colours are hard-coded: all colours and font sizes come from
  `useAppTheme()`, so dark mode, accent colours and text size apply immediately.

## One correction made by the AI before delivery

While writing the component, the AI noticed that the caption's timestamp would be positioned
against the caption's padding (slightly misplaced) and wrapped the caption text and time in an
inner `View`. This happened before the code was delivered, so the snapshot already includes it.
