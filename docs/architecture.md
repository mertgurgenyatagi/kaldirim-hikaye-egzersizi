# Architecture

Where the site runs, where data lives, and how the rules are enforced. Everything has to stay on free tiers.

## Hosting

- **GitHub Pages**, served from this repository (`kaldirim-hikaye-egzersizi`) at **`https://mertgurgenyatagi.github.io/kaldirim-hikaye-egzersizi/`**. Mert confirmed this address is fine until a domain is bought.
- A cheap custom domain will be pointed at it later. When that happens, add the domain to Firebase Auth's authorized domains and update the link in the share message.
- The site is static: HTML, CSS and JS that talk to Firebase directly from the browser, with the Firebase JS SDK loaded from its CDN (the lite Firestore build, which has no live listeners). There's no build step.
- The Firebase web config (apiKey etc.) is public by design and goes in the client code. Security comes from the Firestore rules.

## Backend: Firebase (project `kaldirim-hikaye`, Spark/free plan)

- **Firebase Authentication** (email/password) handles the three writer accounts. Persistence is local, so writers stay signed in until they sign out. See [accounts](accounts.md) for the username → email mapping.
- **Cloud Firestore** stores the story, drafts and settings.
- **No Cloud Functions**, since they need the paid Blaze plan. All enforcement happens in **Firestore security rules**, plus client-side checks.
- The database is in `europe-west3` (Frankfurt). Rules and sign-in settings deploy with `firebase deploy`.

## Data model

| Path | Contents | Read | Write |
|---|---|---|---|
| `turns/{n}` | `n`, author id, text, `createdAt`, `updatedAt` | everyone | create: only the writer whose position is `n mod 3`, only if turn `n-1` exists. Update: the author only, text only, only while turn `n+1` doesn't exist. Never deleted. |
| `drafts/{writer}` | `n` (the turn it was written for), text | that writer | that writer |
| `settings/colours` | one colour key per writer | everyone | a writer, their own key only, never a colour another holds |

- Writer ids are fixed: `mert`, `aylin`, `cetin`. Order and permissions come from them, so there is no `writers` collection.
- The total word count is computed in the browser from the turns.
- The 17-word rule is enforced in the client. [firestore.rules](../firestore.rules) only checks it roughly, because rules can't count words in a Unicode-aware way.

## Reads and the free-tier budget

The Spark plan allows 50,000 document reads per day. Loading every turn as its own document gets expensive as the story grows, because each visit costs one read per turn. Two options:

1. **Simple:** one document per turn, fetched once per page load (no live listeners). This is fine for a long time: 100 turns × 100 visits a day = 10,000 reads.
2. **Scalable:** additionally keep the story text bundled into a few "page" documents (e.g. 500 turns each), updated with each submit, so a visit costs a handful of reads no matter how long the story gets.

Start with option 1. Move to option 2 when the story passes a few hundred turns.

## No live updates

Mert chose reload-only updates ("Live means issues"). The site uses one-time reads (`getDocs`), not `onSnapshot` listeners. That also keeps read counts predictable.

## Out of scope

- Notifications (email/push). The WhatsApp share link covers this.
- Export or backup features.
- Admin UI. Changes are made through code or the Firebase console.
- Edit history.
