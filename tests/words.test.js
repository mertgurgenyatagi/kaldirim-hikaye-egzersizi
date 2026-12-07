import test from 'node:test';
import assert from 'node:assert/strict';
import { count, fit, clean, email, day, nextWriter, shareUrl } from '../words.js';

const words = (n) => Array.from({ length: n }, (_, i) => `k${i + 1}`).join(' ');

test('the examples in the writing rules', () => {
  for (const [text, n] of [['Kadıköy’de', 1], ["Kadıköy'de", 1], ['yarı-açık', 1], ['1923', 1], ['—', 0], ['"Evet,', 1], ['"', 0]]) {
    assert.equal(count(text), n, text);
  }
  assert.equal(count(' bir\n\niki\tüç dört '), 4);
});

test('pasted text is cut off after the 17th word', () => {
  assert.equal(count(fit('', words(30), '')), 17);
  assert.equal(fit('', words(30), ''), words(17));
  assert.equal(fit(`${words(16)} `, 'son fazla', ''), 'son');
  assert.equal(fit(words(17), ' fazla', ''), '');
  assert.equal(fit(words(17), ' —', ''), ' —');
});

test('pasting in the middle keeps what was already after it', () => {
  const part = fit(`${words(8)} `, 'a b c d ', words(8));
  assert.equal(part, 'a ');
});

test('stored text has ordinary spaces and line breaks', () => {
  assert.equal(clean('a b\r\nc'), 'a b\nc');
});

test('usernames in any case sign in', () => {
  for (const typed of ['mert', ' MERT ', 'Mert']) assert.equal(email(typed), 'mert@kaldirim.invalid');
  for (const typed of ['cetin', 'Çetin', 'ÇETİN', 'CETIN']) assert.equal(email(typed), 'cetin@kaldirim.invalid');
  assert.equal(email('AYLIN'), 'aylin@kaldirim.invalid');
});

test('turn order loops', () => {
  assert.deepEqual([0, 1, 2, 3].map(nextWriter), ['mert', 'aylin', 'cetin', 'mert']);
});

test('log date and share message', () => {
  assert.equal(day(new Date(2026, 11, 5, 12)), '5 aralık 2026');
  assert.equal(
    decodeURIComponent(shareUrl('aylin').split('text=')[1]),
    'Aylin, sıra sende. Ben yazdım. https://mertgurgenyatagi.github.io/kaldirim-hikaye-egzersizi/',
  );
});
