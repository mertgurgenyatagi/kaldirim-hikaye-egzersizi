// Everything that talks to Firebase. The SDK is passed in, so this file has no imports from the CDN.
import { DEFAULT_COLOURS, email } from './words.js';

export function createStore(sdk, config) {
  const app = sdk.initializeApp(config);
  const auth = sdk.getAuth(app);
  const db = sdk.getFirestore(app);
  const turnRef = (n) => sdk.doc(db, 'turns', String(n));
  const draftRef = (uid) => sdk.doc(db, 'drafts', uid);
  const coloursRef = sdk.doc(db, 'settings', 'colours');
  const date = (stamp) => (stamp ? stamp.toDate() : new Date());

  return {
    // One-time reads only: the story changes on reload, never live.
    async load() {
      const [snap, colours] = await Promise.all([
        sdk.getDocs(sdk.query(sdk.collection(db, 'turns'), sdk.orderBy('n'))),
        sdk.getDoc(coloursRef),
      ]);
      return {
        turns: snap.docs.map((d) => {
          const { n, author, text, createdAt } = d.data();
          return { n, author, text, createdAt: date(createdAt) };
        }),
        colours: { ...DEFAULT_COLOURS, ...(colours.exists() ? colours.data() : {}) },
      };
    },
    onUser: (listener) => sdk.onAuthStateChanged(auth, (user) => listener(user ? user.uid : null)),
    signIn: (username, password) => sdk.signInWithEmailAndPassword(auth, email(username), password),
    signOut: () => sdk.signOut(auth),
    // The turn and the clearing of its draft land together.
    async submit(uid, n, text) {
      const batch = sdk.writeBatch(db);
      batch.set(turnRef(n), { n, author: uid, text, createdAt: sdk.serverTimestamp(), updatedAt: sdk.serverTimestamp() });
      batch.delete(draftRef(uid));
      await batch.commit();
    },
    edit: (n, text) => sdk.updateDoc(turnRef(n), { text, updatedAt: sdk.serverTimestamp() }),
    async getDraft(uid) {
      const snap = await sdk.getDoc(draftRef(uid));
      return snap.exists() ? snap.data() : null;
    },
    saveDraft: (uid, n, text) => sdk.setDoc(draftRef(uid), { n, text }),
    setColours: (colours) => sdk.setDoc(coloursRef, colours),
  };
}
