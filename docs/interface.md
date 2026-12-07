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

## Visitor

- The story.
- The story's **total word count**, shown discreetly.
- On wide screens, the log of entries at the right (see [Layout](#layout)).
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

Nothing else: no times of day, turn numbers, stats or edit history.

## Writer, their turn

- The page opens with the **cursor at the end of the story**, ready to type on the same line.
- They write directly into the story. No separate box.
- A live word counter, e.g. `9 / 17`.
- A submit button (`gönder`) that stays transparent until exactly 17 words.
- Their draft, if drafts are built (see [writing rules](writing-rules.md#drafts-optional-feature)).

## Share button

- It's shown to the writer who just submitted, until the next writer submits.
- It opens WhatsApp (`https://wa.me/?text=…`) with **"X, sıra sende. Ben yazdım."** plus the site's main address, where X is the next writer's first name (e.g. "Aylin, sıra sende. Ben yazdım.").
- It is the only notification mechanism. There are no emails or push notifications.

## Design

The look is design 14, **Sessiz**, from [the exhibition](../exhibition/designs/14.html): one grey ink, set in Castoro, with almost nothing around the story. Changes Mert asked for on top of it:

### Layout

- **The page never scrolls.** The story sits in a window with no visible border or scrollbar, fading out at its top and bottom, and only that window scrolls. It opens at the end.
- The header **kaldırım hikaye egzersizi** is anchored top left. The account controls are top right.
- The story is centred.
- **Wide screens only:** a log of entries at the right, one line per turn, e.g. `mert, 5 aralık 2026`. Nothing balances it on the left. The asymmetry is deliberate.

### Light and dark

A `gece` / `gündüz` switch, available to everyone and remembered on the device. Until it's used, the page follows the device's setting.

### Colour

- Text never changes colour. A writer's colour is a **backlight** behind their words: a flat, soft tint with no glow or halo.
- It shows when you point at a turn, or point at (or tap) a name under the story. Unsent words are never lit.
- The selection: mavi, mor, kırmızı, yeşil, toprak, deniz.

### Controls

- `giriş` opens two bare underlined fields (name, password) in the same corner.
- After submitting: `sıra aylin'de.`, then `aylin'e haber ver` (the share link) and `değiştir` (edit), all at the end of the story. Editing shows the counter, `gönder` and `vazgeç`.
