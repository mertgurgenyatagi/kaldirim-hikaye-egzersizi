// The page's behaviour against a pretend backend. No browser, so nothing here checks how it looks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { start } from '../app.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const words = (n, p = 'k') => Array.from({ length: n }, (_, i) => `${p}${i + 1}`).join(' ');
const turn = (n, author) => ({ n, author, text: `${n ? ' ' : ''}${words(17, `t${n}_`)}`, createdAt: new Date(2026, 11, 5, 12) });
const tick = () => new Promise((r) => setTimeout(r));

async function open({ uid = null, turns = [], draft = null, fail = false } = {}) {
  const { window } = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ''), { url: 'https://example.test/' });
  window.document.documentElement.dataset.theme = 'light';
  Object.assign(globalThis, { window, document: window.document, Event: window.Event });
  const calls = [];
  let listener;
  const record = (name) => async (...args) => {
    calls.push([name, ...args]);
    if (fail) throw new Error('denied');
  };
  const store = {
    load: async () => ({ turns: [...turns], colours: { mert: 'mavi', aylin: 'mor', cetin: 'kirmizi' } }),
    onUser: (l) => { listener = l; l(uid); },
    signIn: async () => listener('mert'),
    signOut: async () => listener(null),
    submit: record('submit'),
    edit: record('edit'),
    getDraft: async () => draft,
    saveDraft: record('saveDraft'),
    setColours: record('setColours'),
  };
  await start(store);
  const $ = (s) => window.document.querySelector(s);
  const buttonNamed = (text) => [...window.document.querySelectorAll('button')].find((b) => b.textContent === text);
  const type = (text) => {
    $('[data-draft]').textContent = text;
    $('[data-draft]').dispatchEvent(new window.Event('input'));
  };
  return { window, $, calls, type, buttonNamed };
}

test('a visitor reads the story, the count and the log, and cannot write', async () => {
  const { $ } = await open({ turns: [turn(0, 'mert'), turn(1, 'aylin')] });
  assert.equal($('#hikaye').textContent, `${turn(0, 'mert').text}${turn(1, 'aylin').text}`);
  assert.equal($('[data-draft]'), null);
  assert.equal($('#toplam').textContent, '34 kelime.');
  assert.deepEqual([...$('#defter').children].map((li) => li.textContent), ['mert, 5 aralık 2026', 'aylin, 5 aralık 2026']);
  assert.equal($('#giris').hidden, false);
  assert.equal($('#cikis').hidden, true);
});

test('on your turn: counter, send only at 17, never an 18th', async () => {
  const { $, type, calls } = await open({ uid: 'mert' });
  assert.equal($('#sayac').textContent, '0/17');
  assert.equal($('[data-draft]').dataset.w, undefined); // unsent words are never lit
  assert.equal($('.gonder').disabled, true);
  type(words(16));
  assert.equal($('.gonder').disabled, true);
  type(words(17));
  assert.equal($('.gonder').disabled, false);
  type(`${words(17)} x`);
  assert.equal($('[data-draft]').textContent, words(17));
  $('.gonder').click();
  await tick();
  assert.deepEqual(calls.at(-1), ['submit', 'mert', 0, words(17)]);
  assert.equal($('[data-draft]'), null);
  assert.match($('#hikaye').textContent, /sıra aylin’de\./);
  assert.match($('a.eylem').textContent, /aylin’e haber ver/);
  assert.equal($('#toplam').textContent, '17 kelime.');
  assert.equal($('#defter').children.length, 1);
});

test('a refused turn keeps the words on screen', async () => {
  const { $, type } = await open({ uid: 'mert', fail: true });
  type(words(17));
  $('.gonder').click();
  await tick();
  assert.equal($('[data-draft]').textContent, words(17));
  assert.equal($('#hata').textContent, 'olmadı. sayfayı yenile.');
});

test('the last writer can edit until the next one writes', async () => {
  const { $, type, calls, buttonNamed } = await open({ uid: 'mert', turns: [turn(0, 'mert')] });
  buttonNamed('değiştir').click();
  assert.equal($('[data-draft]').textContent, turn(0, 'mert').text);
  type(words(17, 'yeni'));
  $('.gonder').click();
  await tick();
  assert.deepEqual(calls.at(-1), ['edit', 0, words(17, 'yeni')]);
  assert.equal($('#hikaye span').textContent, words(17, 'yeni'));
});

test('someone who is neither next nor last sees only whose turn it is', async () => {
  const { $, buttonNamed } = await open({ uid: 'cetin', turns: [turn(0, 'mert')] });
  assert.match($('#hikaye').textContent, /sıra aylin’de\./);
  assert.equal($('a.eylem'), null);
  assert.equal(buttonNamed('değiştir'), undefined);
});

test('a saved draft comes back only on the turn it was written for', async () => {
  const fresh = await open({ uid: 'mert', draft: { n: 0, text: 'yarım kalan' } });
  assert.equal(fresh.$('[data-draft]').textContent, 'yarım kalan');
  assert.equal(fresh.$('#sayac').textContent, '2/17');
  const stale = await open({ uid: 'mert', draft: { n: 3, text: 'eski' } });
  assert.equal(stale.$('[data-draft]').textContent, '');
});

test('signing in and out', async () => {
  const { $, window } = await open();
  $('#giris').click();
  assert.equal($('#girisform').hidden, false);
  $('#girisform').dispatchEvent(new window.Event('submit', { cancelable: true }));
  await tick();
  assert.equal($('#girisform').hidden, true);
  assert.equal($('#ben').textContent, 'mert');
  assert.ok($('[data-draft]'));
  $('#cikis').click();
  await tick();
  assert.equal($('[data-draft]'), null);
  assert.equal($('#giris').hidden, false);
});

test('taken colours are blocked, and picking one saves it', async () => {
  const { $, calls, window } = await open({ uid: 'mert' });
  const choices = [...window.document.querySelectorAll('#renkler button')];
  assert.deepEqual(choices.filter((b) => b.disabled).map((b) => b.textContent), ['mor, aylin’in', 'kırmızı, çetin’in']);
  choices.find((b) => b.textContent === 'yeşil').click();
  await tick();
  assert.deepEqual(calls.at(-1), ['setColours', { mert: 'yesil', aylin: 'mor', cetin: 'kirmizi' }]);
  assert.equal($('#renkler').hidden, true);
});

test('the theme button and the name switches', async () => {
  const { $, window } = await open();
  $('#tema').click();
  assert.equal(window.document.documentElement.dataset.theme, 'dark');
  assert.equal($('#tema').textContent, 'gündüz');
  assert.equal(window.localStorage.getItem('tema'), 'dark');
  $('[data-goster="aylin"]').click();
  assert.ok(window.document.body.classList.contains('goster-aylin'));
});

// A drag, or a click in the gap between two lines, ends in a click on the paragraph itself.
test('selecting text or placing the cursor is never overridden by a jump to the end', async () => {
  const { $, window, type } = await open({ uid: 'aylin', turns: [turn(0, 'mert')] });
  const draft = $('[data-draft]');
  draft.tabIndex = 0; // jsdom only focuses elements with a tab index
  type('bir iki üç');
  draft.focus();
  const sel = window.getSelection();
  const clickStory = () => $('#hikaye').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

  sel.setBaseAndExtent(draft.firstChild, 0, draft.firstChild, 3);
  clickStory();
  assert.equal(sel.toString(), 'bir', 'a selection in the draft survives');

  sel.collapse(draft.firstChild, 2);
  clickStory();
  assert.equal(sel.anchorOffset, 2, 'a cursor placed inside the draft stays there');

  const older = $('#hikaye span').firstChild;
  sel.setBaseAndExtent(older, 0, older, 4);
  clickStory();
  assert.equal(sel.toString(), older.data.slice(0, 4), 'a selection in the story survives');

  draft.blur();
  sel.collapse(older, 0);
  clickStory();
  assert.equal(window.document.activeElement, draft, 'a plain click on empty space still starts writing');
  sel.modify?.('move', 'forward', 'character');
  assert.ok(sel.anchorNode === draft || draft.contains(sel.anchorNode));
});
