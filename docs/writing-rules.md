# Writing rules

How the exercise works: whose turn it is, what a turn is, and what can change after a turn is submitted.

## The loop

- Three writers, in a fixed order that never changes: **Mert → Aylin → Çetin → Mert → …**
- The story starts empty. Mert writes the first turn.
- If a writer doesn't write, the story waits for them. Nobody gets skipped, there's no time limit, and there's no admin override. Any manual change is made directly in code or data.
- The story never ends. Chapters exist, but only as ordinary text inside the story (see [Chapters](#chapters)).

## A turn

- A turn is **exactly 17 words**. The submit button stays transparent (inactive) until the count reaches 17.
- An 18th word can't be entered. Typing that would start an 18th word is blocked. Pasting is allowed, but pasted text is cut off after the 17th word.
- A turn may end mid-sentence.
- A live word counter is shown while writing.
- A turn continues **on the same line** where the previous turn ended. No space is inserted between turns. If a writer wants a space, they type it.
- The writer types **directly into the story**, at its end. There is no separate writing box. When it's their turn, the page opens with the cursor already placed there.

## What counts as a word

A word is any run of characters between whitespace (spaces, tabs or line breaks) that contains **at least one letter or digit**.

| Text | Words | Why |
|---|---|---|
| `Kadıköy'de` | 1 | apostrophe suffixes stay part of the word |
| `yarı-açık` | 1 | hyphenated words count once |
| `1923` | 1 | numbers count |
| `—` on its own | 0 | no letter or digit |
| `"Evet,` | 1 | punctuation attached to a word is part of it |
| `"` on its own | 0 | quotation marks are free |

- Line breaks and quotation marks are free. Punctuation is used the usual way.
- Chapter titles are words like any others and count toward the 17.
- Only the turn's own text is counted. If a turn starts without a space and visually merges with the previous turn's last word, the merged piece still counts toward the new turn.

## Drafts (optional feature)

The site has to stay lightweight. Drafts are wanted only if they're cheap to build. **If they get cumbersome, drop them**: then an unsent turn is simply lost when the page closes.

If built, keep it as simple as possible:
- A writer can draft only when it is their turn.
- The draft is saved automatically while typing (debounced, e.g. 1–2 s after the last keystroke) to one backend document per writer. It follows the writer to every device and is visible only to them.
- If the same draft is edited on two devices, the last save wins. No merging.
- Submitting turns the draft into the turn and clears the draft.

## After submitting

- The writer can **edit** their latest turn until the next writer submits. After that, the turn is permanent.
- An edited turn must still be exactly 17 words.
- A turn can't be deleted, only edited.
- No edit history is kept. The edited text replaces the original.
- Other people see edits only when they reload. Nothing updates live.
- The date and time of each submission (and of the last edit) are stored. Only the **date** of submission is shown, in the log on wide screens. Times are never shown.

## Chapters

Chapters exist, but the site doesn't treat them specially. A chapter title is plain text typed into a turn. It looks like the rest of the story and counts toward the 17 words. Where and how chapters begin is up to the writers.
