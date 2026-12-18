# Revision 1: message text overlapped the timestamp

| Field | Value |
|---|---|
| Found by | The student, testing the component gallery on a Samsung Android phone (18 Dec 2026) |
| Reported problem | "In the message bubbles, the text sometimes appears on top of the timestamp at the bottom of the bubble." |
| Fixed by | AI (Claude), at the student's request, then reviewed by the student |
| Original output | [`output-MessageBubble.tsx`](./output-MessageBubble.tsx) (unchanged) |
| Current version | `src/components/MessageBubble.tsx` |

## Why it happened

The original output drew the time with `position: 'absolute'` **on top of** the bubble, and tried to
keep the text away from it by adding 8–18 invisible non-breaking spaces at the end of the text.
A non-breaking space is only about a quarter of the font size wide, so the spaces reserved roughly
25 px while the time plus the read ticks need about 50 px. When the last line of a message was long,
the text ran under the time. Larger text sizes made it worse.

## What changed

- Removed the invisible-space trick and the absolute positioning of the time.
- The text and the time now sit in one **wrapping flex row**
  (`flexDirection: 'row'`, `flexWrap: 'wrap'`). The time is a normal flex item after the text:
  if it fits on the last line it stays there, otherwise it moves to its own line.
- `marginLeft: 'auto'` keeps the time on the right while the text stays left-aligned;
  `paddingLeft` keeps a minimum gap between them.
- Photos **without** a caption keep the time as a small dark pill over the photo
  (the only case where it is drawn on top of something, and it is not on top of text).

## How it was checked

An automatic check measured the rectangle of every bubble's text and of its time label in the
component gallery: **0 overlaps** at 85 %, 100 % and 130 % text size, in light and dark theme
(15 bubbles with text each time).

## Trade-off compared with Telegram

Telegram places the time on the last line of a multi-line message whenever that line is short
enough. This layout moves it to its own line for multi-line messages instead. It never overlaps,
at the cost of a slightly taller bubble.

## Diff (original output → current version)

```diff
@@ -48,9 +48,10 @@
   const nameColor = senderSeed ? colors.avatarColors[hashString(senderSeed) % colors.avatarColors.length] : colors.accent;
   const imageOnly = imageKey !== undefined && !text;
 
-  // Time, views and ticks, drawn at the bottom-right of the bubble.
+  // Time, views and ticks. Normally it is a flex item after the text (never on top of it);
+  // only on a photo without a caption is it drawn as a small dark pill over the photo.
   const meta = (onImage: boolean) => (
-    <View style={[s.meta, onImage && s.metaOnImage]}>
+    <View style={onImage ? s.metaOnImage : s.meta}>
       {views !== undefined && (
         <>
           <MaterialCommunityIcons name="eye" size={13} color={onImage ? colors.textOnAccent : metaColor} />
@@ -94,15 +95,11 @@
         )}
 
         {text ? (
-          <View style={imageKey !== undefined ? s.captionBox : undefined}>
-            <View>
-              <Text style={[s.text, { color: textColor }]}>
-                {text}
-                {/* invisible spacer so the last line of text never runs under the time */}
-                <Text style={s.spacer}>{'\u00A0'.repeat(views !== undefined ? 18 : isOutgoing ? 12 : 8)}</Text>
-              </Text>
-              {meta(false)}
-            </View>
+          // Text and time share one wrapping row: if the time fits after the text it stays on the
+          // same line, otherwise it wraps to its own line on the right. They can never overlap.
+          <View style={[s.textRow, imageKey !== undefined && s.captionBox]}>
+            <Text style={[s.text, { color: textColor }]}>{text}</Text>
+            {meta(false)}
           </View>
         ) : null}
 
@@ -152,10 +149,27 @@
     senderOverImage: { paddingHorizontal: spacing(2), paddingTop: spacing(1) },
     image: { width: 240, height: 240, borderRadius: radius - 3 },
     captionBox: { paddingHorizontal: spacing(2), paddingTop: spacing(1.5), paddingBottom: spacing(1) },
-    text: { fontSize: font('body'), lineHeight: font('body') * 1.35 },
-    spacer: { fontSize: font('caption') },
-    meta: { position: 'absolute', right: 0, bottom: -2, flexDirection: 'row', alignItems: 'center' },
-    metaOnImage: { right: 8, bottom: 8, backgroundColor: colors.serviceBubble, borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
+    textRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end' },
+    text: { flexShrink: 1, fontSize: font('body'), lineHeight: font('body') * 1.35 },
+    meta: {
+      flexDirection: 'row',
+      alignItems: 'center',
+      flexShrink: 0,
+      marginLeft: 'auto', // pushes only the time to the right; the text stays left-aligned
+      paddingLeft: spacing(2), // minimum gap between text and time
+      marginBottom: -2, // sits on the baseline of the last text line, like Telegram
+    },
+    metaOnImage: {
+      position: 'absolute',
+      right: 8,
+      bottom: 8,
+      flexDirection: 'row',
+      alignItems: 'center',
+      backgroundColor: colors.serviceBubble,
+      borderRadius: 10,
+      paddingHorizontal: 6,
+      paddingVertical: 2,
+    },
     metaText: { fontSize: font('caption') },
     ticks: { marginLeft: 3 },
     reactions: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing(1.5), gap: spacing(1.5) },
```
