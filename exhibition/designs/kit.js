/* kaldırım hikaye egzersizi: the behaviour every design shares.
   Functional only (counting, the 17-word limit, states, the colour picker). Nothing is saved anywhere. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const body = document.body;
  body.dataset.next ||= 'mert';
  const LIMIT = 17;

  // A word is a whitespace-separated token with at least one letter or digit (docs/writing-rules.md).
  const isWord = (t) => /[\p{L}\p{N}]/u.test(t);
  const words = (s) => s.split(/\s+/).filter(isWord).length;
  const cut = (s) => {
    const re = /\S+/g;
    let m, n = 0;
    while ((m = re.exec(s))) if (isWord(m[0]) && ++n === LIMIT) return s.slice(0, m.index + m[0].length);
    return s;
  };
  const caretToEnd = (el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    r.collapse(false);
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  };

  const draft = document.querySelector('[data-draft]');
  const submit = document.querySelector('[data-submit]');
  const all = (sel) => document.querySelectorAll(sel);

  const sync = () => {
    if (!draft) return;
    const n = words(draft.textContent);
    all('[data-count]').forEach((el) => (el.textContent = n));
    all('[data-left]').forEach((el) => (el.textContent = LIMIT - n));
    body.style.setProperty('--n', n);
    body.dataset.full = n === LIMIT ? 'evet' : 'hayir';
    if (submit) submit.disabled = n !== LIMIT;
  };

  if (draft) {
    try { draft.contentEditable = 'plaintext-only'; } catch { draft.contentEditable = 'true'; }
    draft.spellcheck = false;
    draft.addEventListener('input', () => {
      const t = draft.textContent;
      if (words(t) > LIMIT) { draft.textContent = cut(t); caretToEnd(draft); }
      sync();
    });
    draft.addEventListener('paste', (e) => {
      e.preventDefault();
      document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
    });
    draft.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && submit && !submit.disabled) { e.preventDefault(); submit.click(); }
    });
    sync();
  }

  // States: writing (mert's turn), sent (mert submitted, aylin is next), visitor (signed out).
  let lastWriterState = body.dataset.state || 'writing';
  const setState = (state) => {
    body.dataset.state = state;
    if (state !== 'visitor') lastWriterState = state;
    all('[data-when]').forEach((el) => { el.hidden = !el.dataset.when.split(' ').includes(state); });
  };

  submit?.addEventListener('click', () => {
    if (!draft || words(draft.textContent) !== LIMIT) return;
    draft.removeAttribute('contenteditable');
    draft.removeAttribute('data-draft');
    draft.removeAttribute('data-when');
    draft.removeAttribute('aria-label');
    draft.removeAttribute('role');
    all('[data-total]').forEach((el) => (el.textContent = (Number(el.dataset.total) + LIMIT).toLocaleString('tr-TR')));
    body.dataset.next = 'aylin';
    setState('sent');
    document.dispatchEvent(new CustomEvent('kaldirim:sent', { detail: { turn: draft } }));
    document.querySelector('[data-share]')?.focus({ preventScroll: true });
  });

  all('[data-signout]').forEach((b) => b.addEventListener('click', () => {
    closePicker();
    setState('visitor');
    document.querySelector('[data-signin]')?.focus({ preventScroll: true });
  }));
  all('[data-signin]').forEach((b) => b.addEventListener('click', () => {
    setState(lastWriterState);
    document.querySelector('[data-signout]')?.focus({ preventScroll: true });
  }));

  // The colour picker: a writer picks from the design's own selection, never a colour another writer holds.
  const picker = document.querySelector('[data-picker]');
  const panel = picker && document.getElementById(picker.getAttribute('aria-controls'));
  function closePicker() { if (panel && !panel.hidden) { panel.hidden = true; picker.setAttribute('aria-expanded', 'false'); } }
  if (picker && panel) {
    picker.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      picker.setAttribute('aria-expanded', String(open));
      if (open) (panel.querySelector('[aria-pressed="true"]') || panel.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true });
    });
    panel.addEventListener('click', (e) => {
      const b = e.target.closest('[data-colour]');
      if (!b || b.disabled) return;
      root.style.setProperty('--color-mert', `var(${b.dataset.colour})`);
      panel.querySelectorAll('[data-colour]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      closePicker();
      picker.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { closePicker(); picker.focus({ preventScroll: true }); } });
    document.addEventListener('pointerdown', (e) => { if (!panel.hidden && !panel.contains(e.target) && !picker.contains(e.target)) closePicker(); });
  }

  setState(lastWriterState);

  // The page opens where the story left off.
  const toEnd = () => {
    const box = document.querySelector('[data-scroll-end]');
    if (box) {
      const rl = getComputedStyle(box).writingMode.startsWith('vertical-rl');
      box.scrollLeft = rl ? -box.scrollWidth : box.scrollWidth;
      box.scrollTop = box.scrollHeight;
    }
    // A box that is only a scroller on wide screens leaves the page itself to scroll on narrow ones.
    window.scrollTo(0, document.documentElement.scrollHeight);
  };
  const standalone = window.top === window.self;
  const start = () => {
    toEnd();
    if (standalone && draft) { draft.focus({ preventScroll: true }); caretToEnd(draft); }
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else window.addEventListener('load', start);
})();
