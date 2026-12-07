# kaldırım hikaye egzersizi

A one-page website where three members of the writers' collective **Kaldırım Yazar Kolektifi** (Mert, Aylin and Çetin) write one endless story together, **17 words at a time**, taking turns in a fixed order. Anyone can read it. Only the three can write.

## Status

| | |
|---|---|
| Specification | **Done.** The docs below are the source of truth. |
| Code | **Built.** Tested against the real Firebase project. |
| Address | `https://mertgurgenyatagi.github.io/kaldirim-hikaye-egzersizi/` (GitHub Pages, root of `main`) |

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
- **Drafts:** saved as you type, so they follow a writer between devices.
- **UI:** Turkish, all lowercase, one page that never scrolls. Light and dark. Sign-in, colour picker and sign-out sit in the top right.

## Going live

1. Accounts: `node tools/accounts.mjs` and type the three passwords. **Mert has them. They are deliberately not in this repo.**
2. GitHub Pages: in the repo settings, deploy from the branch `main`, `/ (root)`.
3. Check it on desktop and on a phone. Then Mert writes the first 17 words.

## Working on it

```
npm install && npm test      word rules and page behaviour (no browser, so not the look)
python -m http.server 5000   the site on http://localhost:5000, against the real data
firebase deploy              security rules and sign-in settings
```

## Repo layout

```
index.html style.css           the page
app.js words.js store.js       behaviour, writing rules, data access
main.js firebase-config.js     Firebase wiring
firestore.rules firebase.json  who may write what
tools/accounts.mjs             creates the accounts / resets passwords
tests/                         npm test
docs/                          the specification
exhibition/                    the 35 designs; 14 won
```

Pages serves the repo root, so everything here, `docs/` included, is publicly reachable. There are no secrets in it.
