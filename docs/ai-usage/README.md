# AI usage log

The course requires using an AI tool during development and showing at least one
real prompt, its real output, and the changes made afterwards.

Rules for this folder:

1. Prompts are copied **word for word**. Nothing is rewritten after the fact.
2. AI output is saved as an **unchanged copy** next to the prompt.
3. Changes are described only after they are really made, by the student.

| # | Component | Prompt | AI output | Revisions after testing | Student changes |
|---|---|---|---|---|---|
| 01 | MessageBubble | [prompt.md](01-message-bubble/prompt.md) · [full prompt](01-message-bubble/full-phase-1-prompt.md) | [output-MessageBubble.tsx](01-message-bubble/output-MessageBubble.tsx) (unchanged, SHA-256 `8132af8c…`) · [notes](01-message-bubble/output-notes.md) | [revision 1: timestamp overlap](01-message-bubble/revision-1-timestamp-overlap.md) — bug found by the student on the phone, fixed by the AI | [changes.md](01-message-bubble/changes.md) — no manual edits so far |

## Student testing and contributions

See [student-testing-and-feedback.md](student-testing-and-feedback.md): the student's manual testing on a
Samsung phone, the bugs found that way, the decisions made, and a table separating AI-generated code from
the student's contributions.

## Phase-by-phase record

See [ai-generated-changes.md](ai-generated-changes.md) for which files the AI generated in each phase and how they were checked.

## For the video ("Code and AI" part)

1. Open `prompt.md` and read the MessageBubble part of the request.
2. Open `output-MessageBubble.tsx` and show where it is used in the app.
3. Open `revision-1-timestamp-overlap.md`: the bug you found on the phone and how it was fixed.
4. Open `student-testing-and-feedback.md`: how the app was tested on the phone and what the student decided.
5. Open `changes.md`: it honestly says no manual code edits were made (update it only if you make some).
