// The one page. `store` is the only way to the data (see store.js).
import { LIMIT, WRITERS, PEOPLE, COLOURS, DEFAULT_COLOURS, count, fit, clean, nextWriter, shareUrl, day } from './words.js';

const FAILED = 'olmadı. sayfayı yenile.';

export function start(store) {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const story = $('hikaye');
  const pane = $('pencere');
  const log = $('defter');

  const state = { turns: [], colours: { ...DEFAULT_COLOURS }, uid: null, loaded: false, editing: false };
  let draft = null; // the editable span, while there is one
  let draftTimer = null;

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const button = (className, text, onclick) => el('button', { type: 'button', className, onclick, textContent: text });
  const note = (text) => el('span', { className: 'ic', textContent: text });

  /* ---------- drafts ---------- */

  const myTurn = () => Boolean(state.uid && state.loaded && nextWriter(state.turns.length) === state.uid);
  const stopDraftTimer = () => { clearTimeout(draftTimer); draftTimer = null; };
  const saveDraftNow = () => {
    if (!draftTimer) return;
    stopDraftTimer();
    // A lost draft is acceptable (docs/writing-rules.md), so a failure here is not reported.
    if (draft && myTurn()) store.saveDraft(state.uid, state.turns.length, draft.textContent).catch(() => {});
  };
  const queueDraft = () => {
    if (state.editing) return;
    stopDraftTimer();
    draftTimer = setTimeout(saveDraftNow, 1500);
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveDraftNow(); });

  const loadDraft = async () => {
    if (!myTurn() || !draft) return;
    const uid = state.uid;
    const saved = await store.getDraft(uid).catch(() => null);
    if (!saved || saved.n !== state.turns.length || state.uid !== uid || !draft || draft.textContent) return;
    draft.textContent = saved.text;
    draft.dispatchEvent(new Event('input'));
    focusDraft();
  };

  /* ---------- the editable end of the story ---------- */

  const caretToEnd = (node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    range.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  };
  // Character offsets of the selection inside the editable span.
  const selection = (node) => {
    const sel = window.getSelection();
    const end = node.textContent.length;
    if (!sel.rangeCount || !node.contains(sel.getRangeAt(0).startContainer)) return [end, end];
    const range = sel.getRangeAt(0);
    const before = document.createRange();
    before.selectNodeContents(node);
    before.setEnd(range.startContainer, range.startOffset);
    const from = before.toString().length;
    return [from, from + range.toString().length];
  };
  const placeCaret = (node, offset) => {
    if (!node.firstChild) return;
    const range = document.createRange();
    range.setStart(node.firstChild, Math.min(offset, node.firstChild.length));
    range.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  };
  const toEnd = () => { pane.scrollTop = pane.scrollHeight; log.scrollTop = log.scrollHeight; };
  const focusDraft = () => {
    if (!draft) return;
    draft.focus({ preventScroll: true });
    caretToEnd(draft);
    toEnd();
  };

  // Builds the editable span with its counter and send button.
  const editor = (initial) => {
    const span = el('span', { className: 'taslak', textContent: initial });
    span.dataset.draft = '';
    span.setAttribute('contenteditable', 'plaintext-only');
    span.setAttribute('role', 'textbox');
    span.setAttribute('aria-multiline', 'true');
    span.setAttribute('aria-label', 'sıradaki on yedi kelimen');
    span.spellcheck = false;

    const counter = el('span', { className: 'ic', id: 'sayac' });
    const message = el('span', { className: 'ic', id: 'hata' });
    message.setAttribute('role', 'status');
    const send = button('eylem gonder', 'gönder');

    let good = span.textContent; // the last text that was within the limit
    let caret = good.length;
    const sync = () => {
      const n = count(span.textContent);
      counter.textContent = `${n}/${LIMIT}`;
      send.disabled = n !== LIMIT;
    };

    span.addEventListener('beforeinput', () => { caret = selection(span)[0]; });
    span.addEventListener('input', () => {
      // An 18th word can't be started: put the text back as it was.
      if (count(span.textContent) > LIMIT) { span.textContent = good; placeCaret(span, caret); }
      else good = span.textContent;
      message.textContent = '';
      sync();
      queueDraft();
    });
    // Pasted or dropped text is plain, and cut off after the 17th word.
    const insert = (event, data) => {
      event.preventDefault();
      if (!data) return;
      const [from, to] = selection(span);
      const text = span.textContent;
      const part = fit(text.slice(0, from), clean(data.getData('text/plain')), text.slice(to));
      span.textContent = text.slice(0, from) + part + text.slice(to);
      placeCaret(span, from + part.length);
      span.dispatchEvent(new Event('input'));
    };
    span.addEventListener('paste', (e) => insert(e, e.clipboardData));
    span.addEventListener('drop', (e) => insert(e, e.dataTransfer));
    const cancel = () => { state.editing = false; render(); };
    span.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send.click(); }
      if (e.key === 'Escape' && state.editing) cancel();
    });

    send.addEventListener('click', async () => {
      const text = clean(span.textContent).replace(/\n$/, ''); // browsers keep a spare final line break
      if (count(text) !== LIMIT) return;
      send.disabled = true;
      stopDraftTimer();
      const uid = state.uid;
      try {
        if (state.editing) {
          const last = state.turns[state.turns.length - 1];
          await store.edit(last.n, text);
          last.text = text;
          state.editing = false;
        } else {
          const n = state.turns.length;
          await store.submit(uid, n, text);
          state.turns.push({ n, author: uid, text, createdAt: new Date() });
        }
      } catch {
        // The words stay on screen so they can be copied.
        message.textContent = FAILED;
        send.disabled = false;
        return;
      }
      render();
      toEnd();
    });

    draft = span;
    sync();
    const tools = [counter, send];
    if (state.editing) tools.push(button('eylem', 'vazgeç', cancel));
    return [span, ...tools, message];
  };

  /* ---------- drawing the page ---------- */

  const turnSpan = (turn) => {
    const span = el('span', { textContent: turn.text });
    span.dataset.w = turn.author;
    return span;
  };

  const renderStory = () => {
    stopDraftTimer();
    draft = null;
    if (!state.loaded) return;
    const last = state.turns[state.turns.length - 1];
    const mine = Boolean(state.uid && last && last.author === state.uid);
    if (!mine) state.editing = false;

    // No whitespace between turns: a writer types their own space.
    const nodes = state.turns.map(turnSpan);
    if (state.editing) {
      nodes.pop();
      nodes.push(...editor(last.text));
    } else if (myTurn()) {
      nodes.push(...editor(''));
    } else if (state.uid) {
      const next = nextWriter(state.turns.length);
      nodes.push(note(`sıra ${PEOPLE[next].at}.`));
      if (mine) {
        nodes.push(
          el('a', { className: 'eylem', href: shareUrl(next), target: '_blank', rel: 'noopener', textContent: `${PEOPLE[next].to} haber ver` }),
          button('eylem', 'değiştir', () => { state.editing = true; render(); focusDraft(); }),
        );
      }
    }
    story.replaceChildren(...nodes);
  };

  const renderLog = () => {
    log.replaceChildren(...state.turns.map((t) => el('li', { textContent: `${PEOPLE[t.author].name}, ${day(t.createdAt)}` })));
  };

  const renderColours = () => {
    for (const who of WRITERS) root.style.setProperty(`--color-${who}`, `var(--sw-${state.colours[who]})`);
    root.style.setProperty('--color-me', `var(--color-${state.uid || 'mert'})`);
    $('renkler').replaceChildren(...Object.entries(COLOURS).map(([key, label]) => {
      const holder = WRITERS.find((w) => w !== state.uid && state.colours[w] === key);
      const b = button(`sw-${key}`, '', () => pick(key));
      b.append(el('span', { textContent: holder ? `${label}, ${PEOPLE[holder].of}` : label }));
      b.disabled = Boolean(holder);
      b.setAttribute('aria-pressed', String(state.colours[state.uid] === key));
      return b;
    }));
  };

  const renderAccount = () => {
    const signedIn = Boolean(state.uid);
    $('ben').textContent = signedIn ? PEOPLE[state.uid].name : '';
    for (const id of ['ben', 'renk', 'cikis']) $(id).hidden = !signedIn;
    if (signedIn) $('girisform').hidden = true;
    else closePicker();
    $('giris').hidden = signedIn || !$('girisform').hidden;
  };

  function render() {
    renderAccount();
    renderColours();
    renderStory();
    renderLog();
    if (state.loaded) {
      const total = state.turns.reduce((sum, t) => sum + count(t.text), 0);
      $('toplam').textContent = `${total.toLocaleString('tr-TR')} kelime.`;
    }
  }

  /* ---------- colour picker ---------- */

  function closePicker() {
    $('renkler').hidden = true;
    $('renk').setAttribute('aria-expanded', 'false');
  }
  async function pick(key) {
    const before = state.colours;
    state.colours = { ...before, [state.uid]: key };
    closePicker();
    renderColours();
    try { await store.setColours(state.colours); }
    catch { state.colours = before; renderColours(); }
  }
  $('renk').addEventListener('click', () => {
    const open = $('renkler').hidden;
    $('renkler').hidden = !open;
    $('renk').setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('pointerdown', (e) => {
    if (!$('renkler').hidden && !$('renkler').contains(e.target) && e.target !== $('renk')) closePicker();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePicker(); });

  /* ---------- signing in and out ---------- */

  const form = $('girisform');
  const closeForm = () => {
    form.reset();
    form.hidden = true;
    $('girishata').textContent = '';
    $('giris').hidden = Boolean(state.uid);
  };
  $('giris').addEventListener('click', () => {
    form.hidden = false;
    $('giris').hidden = true;
    form.elements.ad.focus();
  });
  form.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeForm(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    $('girishata').textContent = '';
    try {
      await store.signIn(form.elements.ad.value, form.elements.sifre.value);
      closeForm();
    } catch {
      $('girishata').textContent = 'olmadı.';
    }
  });
  $('cikis').addEventListener('click', () => { saveDraftNow(); store.signOut(); });

  /* ---------- footer switches, theme, window ---------- */

  document.querySelectorAll('[data-goster]').forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    document.body.classList.toggle(`goster-${b.dataset.goster}`, on);
  }));

  const showTheme = () => {
    $('tema').textContent = root.dataset.theme === 'dark' ? 'gündüz' : 'gece';
    document.querySelector('meta[name="theme-color"]').content = window.getComputedStyle(document.body).backgroundColor;
  };
  $('tema').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { window.localStorage.setItem('tema', root.dataset.theme); } catch { /* private mode */ }
    showTheme();
  });
  showTheme();

  // A tap on the empty part of the window puts the cursor at the end of the story.
  // Dragging a selection, or clicking between two lines, also lands here and must be left alone.
  pane.addEventListener('click', (e) => {
    if (!draft || (e.target !== pane && e.target !== story)) return;
    const sel = window.getSelection();
    if (!sel.isCollapsed || (document.activeElement === draft && draft.contains(sel.anchorNode))) return;
    focusDraft();
  });

  // The page never scrolls, so shrink it when a phone keyboard covers the bottom.
  window.visualViewport?.addEventListener('resize', () => {
    document.body.style.height = `${window.visualViewport.height}px`;
    window.scrollTo(0, 0);
    if (draft && document.activeElement === draft) toEnd();
  });

  /* ---------- start ---------- */

  const open = () => {
    render();
    // The page opens where the story left off, with the cursor there on your turn.
    focusDraft();
    toEnd();
    document.fonts?.ready.then(toEnd);
    return loadDraft();
  };

  store.onUser((uid) => {
    state.uid = WRITERS.includes(uid) ? uid : null;
    state.editing = false;
    if (state.loaded) open(); else render();
  });

  return store.load().then(({ turns, colours }) => {
    Object.assign(state, { turns, colours, loaded: true });
    return open();
  }, () => {
    story.replaceChildren(note('hikaye açılmadı. sayfayı yenile.'));
  });
}
