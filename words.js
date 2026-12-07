// The writing rules as plain functions (docs/writing-rules.md).
export const LIMIT = 17;
export const SITE = 'https://mertgurgenyatagi.github.io/kaldirim-hikaye-egzersizi/';

// A word is a whitespace-separated token with at least one letter or digit.
const isWord = (t) => /[\p{L}\p{N}]/u.test(t);
export const count = (s) => s.split(/\s+/).filter(isWord).length;

// The longest part of `insert`, cut at a token's end, that keeps the turn within the limit.
export function fit(before, insert, after) {
  const fits = (part) => count(before + part + after) <= LIMIT;
  if (fits(insert)) return insert;
  const ends = [...insert.matchAll(/\S+/g)].map((m) => m.index + m[0].length).reverse();
  const tail = insert.match(/\s*$/)[0]; // kept, so a trimmed paste doesn't glue onto what follows
  for (const end of ends) if (fits(insert.slice(0, end) + tail)) return insert.slice(0, end) + tail;
  return '';
}

// Browsers type non-breaking spaces into editable text; store ordinary ones.
export const clean = (s) => s.replace(/\r\n?/g, '\n').replace(/[^\S\n\t ]/g, ' ');

export const WRITERS = ['mert', 'aylin', 'cetin'];
export const nextWriter = (turnCount) => WRITERS[turnCount % WRITERS.length];

export const PEOPLE = {
  mert: { name: 'mert', at: 'mert’te', to: 'mert’e', of: 'mert’in', greet: 'Mert' },
  aylin: { name: 'aylin', at: 'aylin’de', to: 'aylin’e', of: 'aylin’in', greet: 'Aylin' },
  cetin: { name: 'çetin', at: 'çetin’de', to: 'çetin’e', of: 'çetin’in', greet: 'Çetin' },
};

export const COLOURS = { mavi: 'mavi', mor: 'mor', kirmizi: 'kırmızı', yesil: 'yeşil', toprak: 'toprak', deniz: 'deniz' };
export const DEFAULT_COLOURS = { mert: 'mavi', aylin: 'mor', cetin: 'kirmizi' };

export const shareUrl = (next) =>
  `https://wa.me/?text=${encodeURIComponent(`${PEOPLE[next].greet}, sıra sende. Ben yazdım. ${SITE}`)}`;

// "Mert", " ÇETİN " and "AYLIN" all sign in; the accounts are <username>@kaldirim.invalid.
export const email = (username) =>
  `${username.trim().toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ı/g, 'i')}@kaldirim.invalid`;

export const day = (date) =>
  date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).toLocaleLowerCase('tr');
