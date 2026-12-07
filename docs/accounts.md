# Accounts

Who can sign in, how, and what a writer can change.

## Writers

| Name | Username | Default colour | Turn position |
|---|---|---|---|
| Mert | `mert` | blue | 0 (writes first) |
| Aylin | `aylin` | purple | 1 |
| Çetin | `cetin` | red | 2 |

- **Passwords are not kept in this repo.** Mert holds them. They're all at least 6 characters, so they work with Firebase as they are, with no padding or other tricks.
- There is no sign-up; public account creation is switched off. The three accounts are created with `node tools/accounts.mjs`, which asks for the passwords and gives the accounts the fixed ids `mert`, `aylin` and `cetin`. The security rules depend on those ids, so **don't create the accounts by hand in the console**.
- Writers can't change their password. Run the same script again to reset the passwords.

## Signing in

- The sign-in is in the **top right** of the page. The sign-out is in the same place once signed in.
- A writer stays signed in until they sign out themselves, and can be signed in on several devices at once (desktop and phone).
- Visitors don't need to sign in to read.

### Username → Firebase email

Firebase email/password sign-in needs an email address, so the site maps the username to one:

```
username (trimmed, lowercased)  →  <username>@kaldirim.invalid
```

So `mert`, `Mert` and ` MERT ` all sign in as `mert@kaldirim.invalid`. Lowercasing was the easier option, and case doesn't matter to Mert. The `.invalid` domain can never receive mail, which is fine: no emails are ever sent. `ç` and `ı` are read as `c` and `i`, so `Çetin` works too.

## Settings

A writer's only setting is their **colour**. There is no settings page (the site is a single page), so the colour picker lives in the top-right corner, next to the sign-out.

- The defaults are Mert blue, Aylin purple, Çetin red.
- A writer can pick another colour from a fixed selection, but not one another writer is already using.
- Readers can see which colour belongs to whom.
- The selection and how colours show in the text are in [interface](interface.md#colour).
