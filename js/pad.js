/* v1.12.1 (card T22): our own number pad on touch devices, and computer keys.
   Loaded before app.js; it uses app.js (openLine, nextBox, reveal, ...) only when something happens.
   The rules are in docs/keyboard-rules.md. */
'use strict';

const MOUSE = matchMedia('(hover: hover) and (pointer: fine)');
const TEXT_BOX = 'input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=date]):not([type=hidden]), textarea';
let byKey = false; // the last thing used was the keyboard: keep the cursor somewhere visible after a redraw
document.addEventListener('keydown', () => { byKey = true; }, true);
document.addEventListener('pointerdown', () => { byKey = false; }, true);

/* ---------- finding an element again after a redraw ---------- */
function markOf(el) {
  if (!el || el === document.body) return '';
  if (el.id) return '#' + CSS.escape(el.id);
  const data = [...el.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
  return data ? el.tagName.toLowerCase() + data : '';
}
function focusMark(mark, root = document) {
  const el = mark && root.querySelector(mark); if (!el) return false;
  if (!MOUSE.matches && el.matches(TEXT_BOX)) return false; // never raise a phone's keyboard by ourselves
  el.focus({ preventScroll: true }); return true;
}

/* ---------- what every newly drawn screen or sheet needs ---------- */
function prepKeys(root) {
  // on touch a number box keeps being a real box, but the phone's keyboard stays down: our pad types into it
  if (!MOUSE.matches) root.querySelectorAll('input[inputmode=decimal], input[inputmode=numeric]').forEach(e => { e.dataset.num = e.inputMode; e.inputMode = 'none'; });
  // rows and file buttons that are not real buttons can still be reached and pressed with the keyboard
  root.querySelectorAll('[data-act]:not(button, a, input, select, textarea), label.btn').forEach(e => { e.tabIndex = 0; e.setAttribute('role', 'button'); });
}

/* ================= the number pad ================= */
let padEl = null; // the box the pad types into
let padTimer, repeatTimer, pointerOn = null, justEntered = null;
const PAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '00'];

function padNode() {
  let pad = document.getElementById('pad'); if (pad) return pad;
  pad = document.createElement('div'); pad.id = 'pad'; pad.hidden = true; pad.setAttribute('data-keep', ''); pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', 'Number pad');
  const cls = k => k === '.' ? 'kdot' : 'k' + k;
  pad.innerHTML = `<div class="padh"><span class="padt"></span><button type="button" class="padclose" data-pad="done" tabindex="-1">Done</button></div>
    <div class="padk">${PAD_KEYS.map(k => `<button type="button" class="${cls(k)}" data-key="${k}" tabindex="-1">${k}</button>`).join('')}
      <button type="button" class="fn kdel" data-key="del" tabindex="-1" aria-label="Delete">⌫</button>
      <button type="button" class="kback" data-pad="back" tabindex="-1"></button>
      <button type="button" class="knext" data-pad="next" tabindex="-1"></button>
      <button type="button" class="fn kdone" data-pad="done" tabindex="-1">Done</button></div>`;
  document.body.appendChild(pad);
  pad.addEventListener('pointerdown', e => {
    const k = e.target.closest('[data-key]')?.dataset.key; if (!k) return;
    padKey(k); stopRepeat();
    if (k === 'del') repeatTimer = setTimeout(() => { repeatTimer = setInterval(() => padKey('del'), 70); }, 450);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => pad.addEventListener(t, stopRepeat, true));
  pad.addEventListener('contextmenu', e => e.preventDefault()); // a held key is not a long press
  pad.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.key) { if (!e.detail) padKey(b.dataset.key); return; } // pressed by a screen reader: no pointer events
    if (b.getAttribute('aria-disabled') === 'true') return;
    const inLine = padEl?.closest('.line.led');
    if (b.dataset.pad === 'done' || !inLine) return padShut();
    if (b.dataset.pad === 'next') nextBox(); else prevBox();
  });
  return pad;
}
function stopRepeat() { clearTimeout(repeatTimer); clearInterval(repeatTimer); }

function padKey(k) {
  const el = padEl; if (!el?.isConnected || el.disabled) return stopRepeat();
  if (document.activeElement !== el) el.focus({ preventScroll: true });
  let a = el.selectionStart ?? el.value.length; const b = el.selectionEnd ?? a;
  if (k === 'del') { if (a === b) a = Math.max(0, a - 1); if (a === b) return; el.setRangeText('', a, b, 'end'); }
  else {
    if (k === '.' && (el.dataset.num !== 'decimal' || (el.value.slice(0, a) + el.value.slice(b)).includes('.'))) return;
    el.setRangeText(k, a, b, 'end');
  }
  el.dispatchEvent(new Event('input', { bubbles: true })); // saves and totals as if typed
}

/* The words on the pad: which box this is, and where Back and Next go. */
function padLabels() {
  const pad = document.getElementById('pad'); if (!pad || pad.hidden || !padEl) return;
  const nav = padEl.closest('.line.led') ? lineNav() : null;
  const name = nav ? nav.title : (padEl.closest('label')?.childNodes[0]?.textContent.trim() || padEl.getAttribute('aria-label') || '');
  const put = (sel, html) => { const e = pad.querySelector(sel); if (e.innerHTML !== html) e.innerHTML = html; };
  put('.padt', esc(name));
  put('[data-pad=back]', nav ? `<span>‹ Back</span><small>${esc(nav.from)}</small>` : '<span>‹ Back</span>');
  put('[data-pad=next]', nav ? `<span>Next ›</span><small>${esc(nav.to)}</small>` : '<span>Done</span>');
  pad.querySelector('[data-pad=back]').setAttribute('aria-disabled', !nav || nav.first);
  pad.querySelector('[data-key="."]').setAttribute('aria-disabled', padEl.dataset.num !== 'decimal');
}
function padShow(el) {
  const pad = padNode(); clearTimeout(padTimer);
  padEl = el; pad.hidden = false;
  document.body.classList.add('padup');
  padLabels(); barFit(); padSize();
}
function padSize() { const pad = document.getElementById('pad'); if (pad && !pad.hidden) document.documentElement.style.setProperty('--padh', pad.offsetHeight + 'px'); }
function padHide() {
  const pad = document.getElementById('pad'); clearTimeout(padTimer); stopRepeat(); padEl = null;
  if (pad) pad.hidden = true;
  document.body.classList.remove('padup');
}
function padShut() { if (document.activeElement === padEl) padEl.blur(); padHide(); }

document.addEventListener('focusin', e => {
  const el = e.target;
  if (el.matches?.('input[data-num]') && !el.disabled) {
    padShow(el); el.select();
    justEntered = pointerOn === el ? el : null; // a tap puts the caret down after this: select again on its click
  } else if (!el.closest?.('#pad')) padHide();
});
document.addEventListener('focusout', () => {
  clearTimeout(padTimer);
  // a little later, so a tap on a button under the pad lands before anything moves
  padTimer = setTimeout(() => { const a = document.activeElement; if (!a?.matches?.('input[data-num]') && !a?.closest?.('#pad')) padHide(); }, 200);
});
document.addEventListener('pointerdown', e => { pointerOn = e.target; }, true);
document.addEventListener('click', e => { if (e.target === justEntered) e.target.select(); justEntered = null; }, true);
/* A tap outside closes the pad. Looked at after the app's own tap handler, which may have moved the cursor. */
let focusAtClick = null;
document.addEventListener('click', () => { focusAtClick = document.activeElement; }, true);
window.addEventListener('click', e => {
  if (!padEl || focusAtClick !== padEl || document.activeElement !== padEl) return;
  if (e.target.closest?.('#pad, [data-keep], input, textarea, select, label')) return;
  padShut();
});
window.addEventListener('resize', () => { padSize(); if (padEl) reveal(); });

/* ================= computer keys ================= */
let sheetBack = ''; // what opened the sheet

/* The cursor goes into a sheet as it opens; on touch never into a text box. */
function focusSheet(o) {
  const sheet = o.querySelector('.sheet'); sheet.tabIndex = -1;
  const first = MOUSE.matches ? o.querySelector(TEXT_BOX) || tabbable(o)[0] : null;
  (first || sheet).focus({ preventScroll: true });
}
const topLayer = () => document.getElementById('ask') || document.getElementById('viewer') || document.getElementById('sheet');
const tabbable = root => [...root.querySelectorAll('button, input, select, textarea, a[href], summary, [tabindex]')]
  .filter(e => e.tabIndex >= 0 && !e.disabled && e.getClientRects().length);

/* A sheet holding typed words that are not saved asks before Esc drops it. */
const typedIn = o => [...o.querySelectorAll(TEXT_BOX)].some(e => e.value.trim() && e.value !== e.defaultValue);
function askClose() {
  const o = document.getElementById('sheet'); if (!o) return;
  if (!typedIn(o)) return closeSheet();
  const was = document.activeElement;
  const q = document.createElement('div'); q.className = 'overlay'; q.id = 'ask';
  q.innerHTML = `<div class="sheet" role="alertdialog" aria-modal="true" aria-label="Close without saving?"><h2>Close without saving?</h2>
    <p class="muted" style="margin:0">What you typed here is not saved.</p>
    <div class="acts"><button class="btn" data-ask="keep">Keep typing</button><button class="btn danger" data-ask="drop">Close</button></div></div>`;
  q.addEventListener('click', e => {
    const a = e.target.closest('[data-ask]')?.dataset.ask;
    if (e.target !== q && !a) return;
    q.remove();
    if (a === 'drop') closeSheet(); else was.focus({ preventScroll: true });
  });
  document.body.appendChild(q);
  q.querySelector('[data-ask=keep]').focus({ preventScroll: true });
}

/* Esc closes one layer at a time: the question, the PDF, a sheet, the suggestions, then the open line. */
function escapeLayer() {
  const ask = document.getElementById('ask');
  if (ask) return ask.querySelector('[data-ask=keep]').click(), true;
  if (document.getElementById('viewer')) return ACT.closeviewer(), true;
  if (document.getElementById('sheet')) return askClose(), true;
  if (shutSuggest()) return true;
  if (route.name === 'project' && ui.page?.line) return ACT.lineclose(), true;
  return false;
}

/* Enter in the last box of a sheet, or in the sign-in box, does the main action. */
const PAGE_MAIN = { cid: '[data-act=lockcid], [data-act=connect]', sharemail: '[data-act=share]', paylink: '[data-act=paysave]' };
function mainAction(box) {
  const sheet = box.closest('.sheet, [data-form]'); // a sheet, or a short form on its own page
  if (sheet) return sheet.querySelector('.acts .btn.primary, .acts .btn.danger, [data-act=create]');
  return PAGE_MAIN[box.id] ? (box.closest('section') || document).querySelector(PAGE_MAIN[box.id]) : null;
}

document.addEventListener('keydown', e => {
  if (e.isComposing || e.defaultPrevented) return;
  const el = e.target;
  if (e.key === 'Escape') { if (escapeLayer()) e.preventDefault(); return; }
  if (e.key === 'Tab') {
    const top = topLayer(); if (!top) return;
    const all = tabbable(top); if (!all.length) return;
    const i = all.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i < 0 || i === all.length - 1) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && el.matches?.('[role=button]:not(button)')) { e.preventDefault(); el.click(); return; }
  if (e.key !== 'Enter' || !el.matches?.(TEXT_BOX) || el.closest('.line.led') || el.id === 'descnew') return;
  if (el.tagName === 'TEXTAREA') { if (e.ctrlKey || e.metaKey) { const main = mainAction(el); if (main) { e.preventDefault(); main.click(); } } return; }
  const sheet = el.closest('.sheet, [data-form]');
  if (sheet) {
    const boxes = [...sheet.querySelectorAll(TEXT_BOX)].filter(b => !b.disabled), next = boxes[boxes.indexOf(el) + 1];
    if (next) { e.preventDefault(); next.focus(); return; }
  }
  const main = mainAction(el);
  if (main) { e.preventDefault(); main.click(); return; }
  // supervision entries: Enter to the next box, Shift+Enter back
  const list = el.closest('.sec-b .line')?.closest('.sec-b');
  if (list) {
    const boxes = [...list.querySelectorAll('.line input:not([type=date])')], next = boxes[boxes.indexOf(el) + (e.shiftKey ? -1 : 1)];
    if (next) { e.preventDefault(); next.focus(); next.select(); }
  }
});
