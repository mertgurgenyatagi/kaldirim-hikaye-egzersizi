# kaldırım hikaye egzersizi

A one-page website where three members of the writers' collective **Kaldırım Yazar Kolektifi** (Mert, Aylin and Çetin) write one endless story together, **17 words at a time**, taking turns in a fixed order. Anyone can read it. Only the three can write.

## Status

| | |
|---|---|
| Specification | **Done.** Gathered over six questionnaires. The docs below are the source of truth. |
| Code | **Not started.** Nothing in this repo runs yet. |
| Target | Live **tonight, 2026-12-07**, at `https://mertgurgenyatagi.github.io/kaldirim-hikaye-egzersizi/` |
| Design | Deferred. Ship a bare, neutral layout first. The colour display and overall look come in a later design stage. |

## Read these first

Each doc covers one aspect. They don't need to be read in order:

| Doc | Covers |
|---|---|
| [docs/writing-rules.md](docs/writing-rules.md) | turn order, the 17-word turn, what counts as a word, editing, drafts, chapters |
| [docs/interface.md](docs/interface.md) | what visitors and writers see, the share button, the feel, what's deferred to design |
| [docs/accounts.md](docs/accounts.md) | the three accounts, username → Firebase email mapping, the colour setting |
| [docs/architecture.md](docs/architecture.md) | GitHub Pages + Firebase (free plan), data model, security rules, read budget |

The raw answers they're based on are in [docs/questionnaire_answers/](docs/questionnaire_answers/). If a doc and an answer seem to disagree, the later answer wins.

## The essentials in one screen

- **Order:** mert → aylin → çetin → mert … forever. The story starts empty, and Mert goes first. If someone doesn't write, the story waits.
- **A turn:** exactly 17 words, typed directly at the end of the story on the same line, with no auto-space. A live counter; submit stays transparent until 17; an 18th word is impossible. Paste is allowed but trimmed to 17.
- **A word:** a whitespace-separated token containing at least one letter or digit. `Kadıköy'de`, `yarı-açık` and `1923` count as 1 word each. `—` or `"` on its own counts as 0.
- **Editing:** a writer can edit their latest turn (still exactly 17 words) until the next writer submits. No deleting, no history.
- **Reading:** public. The page opens at the end of the story. Updates appear on reload only, never live. The total word count is visible to everyone.
- **Sharing:** after submitting, the writer gets a WhatsApp button with "X, sıra sende. Ben yazdım." + the site link, until the next writer submits. This is the only notification.
- **Drafts:** optional. Build them only if they're cheap, otherwise drop them. The site must stay lightweight.
- **UI:** Turkish, all lowercase, one page. Sign-in, colour picker and sign-out sit in the top right.

## Going live: checklist

1. **Firebase** (Mert will grant access): create a *new* project on the free Spark plan. Enable Email/Password auth and Cloud Firestore.
2. **Accounts:** in the Firebase console, create `mert@kaldirim.invalid`, `aylin@kaldirim.invalid` and `cetin@kaldirim.invalid`. **Mert has the passwords. They are deliberately not in this repo.**
3. **Firestore:** add `writers/{uid}` docs (first name, position 0/1/2, default colour) and the security rules described in [architecture.md](docs/architecture.md#data-model-proposed).
4. **Site:** build the single page (`index.html` + JS + CSS) at the repo root, with the Firebase web config in the client.
5. **Auth domain:** add `mertgurgenyatagi.github.io` to Firebase Auth's authorized domains.
6. **Pages:** enable GitHub Pages for this repo and serve the branch root.
7. Check it on desktop and on a phone. Then Mert writes the first 17 words.

## Not in this repo

- **Passwords:** Mert holds them.
- **Firebase access:** Mert grants it.
- **The custom domain:** to be bought later. When it is, update the share link and the authorized domains.

## Repo layout and branches

```
README.md                  this handover
docs/                      the specification (see table above)
docs/questionnaire_answers answers to questionnaires 01–06 (passwords removed)
docs/questionnaire/        the questionnaire page used to gather the spec (not part of the site)
```

The branches are `main` → `development` → `questionnaires`. The specification work was done on `questionnaires` and hasn't been committed yet.

Note: if Pages serves the branch root, everything under `docs/` is publicly reachable too, the answer files included. That's harmless now that the passwords are gone. Move or exclude `docs/` if that's unwanted.
