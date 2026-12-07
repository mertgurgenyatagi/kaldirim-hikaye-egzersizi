# Interface

What people see and touch: visitors and signed-in writers, on desktop and phone.

## Feel

Very minimal, obtuse and esoteric: modern in an eccentrically opaque way. The page is the story, with as little else around it as possible.

- **One page only.** There's no about page, settings page or separate sign-in page. Everything happens on the story page.
- Interface language: **Turkish, all lowercase**, e.g. `giriş`, `çıkış`, `sıra aylin'de`, `1.234 kelime`.
- Browser tab title: **kaldırım hikaye egzersizi**
- The only names shown are the writers' first names: mert, aylin, çetin.
- Everything is plain text. There's no formatting, and chapter titles look like the rest of the story.
- It must work on both desktop and mobile.
- Search-engine visibility doesn't matter.
- Lightweight above all: a plain static page, with no framework unless it earns its place.
- Mert intends to use a design plugin called "hallmark" for the visual design. It isn't installed in this environment yet.

## Visitor

- The story.
- The story's **total word count**, shown discreetly.
- The page opens **where the story left off** (the end). The full story is available by scrolling up.
- New turns appear on reload. There are no live updates.
- A quiet `giriş` (sign-in) in the top right.

## Writer, not their turn

Decided on Mert's behalf ("your call"), kept deliberately sparse:

- Whose turn it is: `sıra aylin'de`
- The total word count, same as visitors.
- The whole story, opening at the end.
- The **share button**, if they were the last to submit (see below).
- Top right: their colour picker and `çıkış` (sign-out).

Nothing else: no timestamps, turn numbers, stats or history.

## Writer, their turn

- The page opens with the **cursor at the end of the story**, ready to type on the same line.
- They write directly into the story. No separate box.
- A live word counter, e.g. `9 / 17`.
- A submit button that stays transparent until exactly 17 words.
- Their draft, if drafts are built (see [writing rules](writing-rules.md#drafts-optional-feature)).

## Share button

- It's shown to the writer who just submitted, until the next writer submits.
- It opens WhatsApp (`https://wa.me/?text=…`) with **"X, sıra sende. Ben yazdım."** plus the site's main address, where X is the next writer's first name (e.g. "Aylin, sıra sende. Ben yazdım.").
- It is the only notification mechanism. There are no emails or push notifications.

## Deferred to design

These are deliberately open and belong to the design stage:

- How each writer's colour shows up in the text.
- How readers learn which colour belongs to whom.
- Which colours are in the selection.
- Where the share button sits, and the exact look of the counter, submit button and top-right controls.

Until the design stage happens, a working build can use a bare, neutral layout.
