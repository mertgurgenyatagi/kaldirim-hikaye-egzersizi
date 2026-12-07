// Creates the three writer accounts, or resets their passwords: node tools/accounts.mjs
// Passwords are typed here and sent to Firebase only; they are never written to the repo.
// Needs a signed-in Firebase CLI.
import { execSync } from 'node:child_process';
import { createHmac, randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import config from '../firebase-config.js';
import { WRITERS, email } from '../words.js';

async function readPasswords() {
  // Piped input: one password per line, in turn order.
  if (!process.stdin.isTTY) {
    const lines = [];
    for await (const line of createInterface({ input: process.stdin })) lines.push(line);
    return lines;
  }
  let muted = false;
  const output = new Writable({ write(chunk, encoding, done) { if (!muted) process.stdout.write(chunk, encoding); done(); } });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  const ask = (prompt) => new Promise((resolve) => {
    rl.question(prompt, (answer) => { muted = false; process.stdout.write('\n'); resolve(answer); });
    muted = true;
  });
  const passwords = [];
  for (const writer of WRITERS) passwords.push(await ask(`password for ${writer} (hidden): `));
  rl.close();
  return passwords;
}

const passwords = await readPasswords();
const short = WRITERS.filter((_, i) => (passwords[i] ?? '').length < 6);
if (short.length) {
  console.error(`Nothing changed. Passwords need at least 6 characters: ${short.join(', ')}`);
  process.exit(1);
}

const key = randomBytes(32);
const users = WRITERS.map((writer, i) => {
  const salt = randomBytes(16);
  return {
    localId: writer, // the security rules depend on these exact ids
    email: email(writer),
    salt: salt.toString('base64'),
    passwordHash: createHmac('sha256', key).update(salt).update(passwords[i], 'utf8').digest('base64'),
  };
});

const dir = mkdtempSync(join(tmpdir(), 'kaldirim-'));
try {
  const file = join(dir, 'users.json');
  writeFileSync(file, JSON.stringify({ users }));
  execSync(`firebase auth:import "${file}" --hash-algo=HMAC_SHA256 --hash-input-order=SALT_FIRST --hash-key=${key.toString('base64')} --project ${config.projectId}`, { stdio: 'inherit' });
} catch {
  // The Windows CLI can crash while exiting; the sign-in check below is what counts.
} finally {
  rmSync(dir, { recursive: true, force: true });
}

let failed = false;
for (const [i, writer] of WRITERS.entries()) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${config.apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email(writer), password: passwords[i], returnSecureToken: true }),
  });
  const body = await res.json();
  const ok = res.ok && body.localId === writer;
  failed ||= !ok;
  console.log(`${writer}: ${ok ? 'can sign in' : `FAILED (${body.error?.message ?? 'wrong account id'})`}`);
}
process.exitCode = failed ? 1 : 0;
