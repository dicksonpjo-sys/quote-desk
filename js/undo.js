/* v1.12.4 (card T25): Undo and Redo, the bar above the phone's keyboard, and the list of computer keys.
   Loaded after pad.js and before app.js: its "focusin" runs before the page is placed. It uses app.js only when something happens.
   A step holds only what it touched, before and after, never a copy of the whole quote. Kept in memory until the app closes;
   nothing about undo is stored in the data. Undoing is a normal new edit (touchP), saved and synced as usual. */
'use strict';

const HIST_MAX = 50;
const DOC_F = ['name', 'category', 'client', 'clientLabel', 'date', 'validDays', 'templateId', 'mode', 'singlePage', 'signatoryId', 'bankId', 'selectedTier', 'studioId', 'groupId', 'gstRate'];
const SEC_F = ['name', 'subtitle', 'discountType', 'discount', 'durMode', 'durManual'];
const stacks = new Map();  // document id → { past: [], future: [] }
const shadows = new Map(); // document id → what it held after its last step
const freshLines = new Set(); // lines made by "+ Add line" or Next: while empty they are not there
let histBox = 0, histLabel = '', boxSession = 0, batch = null;

const cp = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
const stable = v => v === undefined ? 'u' : v === null || typeof v !== 'object' ? JSON.stringify(v)
  : Array.isArray(v) ? '[' + v.map(stable).join() + ']' : '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => k + ':' + stable(v[k])).join() + '}';
const eq = (a, b) => stable(a) === stable(b);
const docById = id => store.projects.find(x => x.id === id && !x.deleted);
const stackOf = id => { if (!stacks.has(id)) stacks.set(id, { past: [], future: [] }); return stacks.get(id); };

/* Who can be undone at all: not View only, not an issued or cancelled final bill. */
const canDoc = p => !!p && !p.deleted && !readOnly() && !(kindOf(p) === 'invoice' && p.status !== 'Draft');
const histPage = () => unlocked() && (route.name === 'project' || route.name === 'invoice') && canDoc(curP());

/* ---------- what a document holds, as separate things ---------- */
function snap(p) {
  const kind = kindOf(p), f = {};
  DOC_F.forEach(k => { f[k] = cp(p[k]); });
  if (kind === 'invoice') f.items = cp(p.items); else f.status = p.status;
  for (const part of ['pdf', 'buyer']) Object.keys(p[part] || {}).forEach(k => { f[part + '.' + k] = cp(p[part][k]); });
  return { kind, f, secs: cp(p.sections || []), blocks: cp(p.blocks || []) };
}
/* How two values are compared. An empty breakdown line is the same as no line (a supervision entry counts even when empty). */
function norm(it, v) {
  if (v === undefined) return v;
  if (it.kind !== 'quote') return v;
  if (it.t === 'line') return blankLine(v) ? undefined : v;
  if (it.t === 'sec') { const s = { ...v, lines: v.lines.filter(l => !blankLine(l)) }; delete s.pay; return s; }
  return v;
}
const itemKey = it => [it.d, it.t, it.sid, it.id, it.k].join('|');

function diff(id, a, b) {
  const out = [], kind = b.kind, add = it => { const x = { d: id, kind, ...it }; if (!eq(norm(x, x.b), norm(x, x.a))) out.push(x); };
  for (const k of new Set([...Object.keys(a.f), ...Object.keys(b.f)])) add({ t: 'f', k, b: a.f[k], a: b.f[k] });
  const ids = l => l.map(x => x.id);
  const order = (t, x, y) => { const was = ids(x).filter(i => ids(y).includes(i)), now = ids(y).filter(i => was.includes(i)); add({ t, b: was, a: now }); };
  for (const sid of new Set([...ids(a.secs), ...ids(b.secs)])) {
    const i = ids(a.secs).indexOf(sid), j = ids(b.secs).indexOf(sid), x = a.secs[i], y = b.secs[j];
    if (!x || !y) { add({ t: 'sec', sid, at: x ? i : j, b: x, a: y }); continue; }
    SEC_F.forEach(k => add({ t: 'sf', sid, k, b: x[k], a: y[k] }));
    for (const lid of new Set([...ids(x.lines), ...ids(y.lines)])) {
      const m = ids(x.lines).indexOf(lid), n = ids(y.lines).indexOf(lid);
      let was = x.lines[m];
      if (was && kind === 'quote' && blankLine(was) && freshLines.has(lid)) was = undefined;
      add({ t: 'line', sid, id: lid, at: n < 0 ? m : n, b: was, a: y.lines[n] });
    }
  }
  order('osec', a.secs, b.secs);
  for (const bid of new Set([...ids(a.blocks), ...ids(b.blocks)])) {
    const i = ids(a.blocks).indexOf(bid), j = ids(b.blocks).indexOf(bid);
    add({ t: 'blk', id: bid, at: j < 0 ? i : j, b: a.blocks[i], a: b.blocks[j] });
  }
  order('oblk', a.blocks, b.blocks);
  return out;
}

/* ---------- recording ---------- */
/* Called by the page as it is drawn, and by touchP before nothing else: what the document holds now. */
function watch(p) { if (p && !batch) shadows.set(p.id, snap(p)); }
/* Called by touchP after every edit. */
function record(p) {
  const box = histBox, label = histLabel; histBox = 0; histLabel = '';
  if (batch) return batch.add(p.id);
  const was = shadows.get(p.id), now = snap(p);
  shadows.set(p.id, now);
  if (was && canDoc(p)) push(p.id, diff(p.id, was, now), box, label);
}
function push(id, items, box, label) {
  if (!items.length) return;
  const h = stackOf(id), top = h.past.at(-1);
  const same = (x, y) => itemKey(x) === itemKey(y);
  if (box && top && top.box === box && items.every(i => { const o = top.items.find(x => same(x, i)); return !o || eq(norm(o, o.a), norm(i, i.b)); })) {
    items.forEach(i => { const o = top.items.find(x => same(x, i)); if (o) o.a = i.a; else top.items.push(i); });
    top.items = top.items.filter(x => !eq(norm(x, x.b), norm(x, x.a)));
    if (!top.items.length) h.past.pop();
  } else { h.past.push({ items, box, label }); if (h.past.length > HIST_MAX) h.past.shift(); }
  h.future = [];
  arrows();
}
/* Several edits as one step (grouping, a suggestion with its rate). The step is kept with the first document. */
function oneStep(docs, label, fn) {
  docs.forEach(watch); batch = new Set();
  let seen;
  try { fn(); } finally { seen = batch; batch = null; }
  const items = [];
  docs.filter(p => seen.has(p.id)).forEach(p => { const now = snap(p); items.push(...diff(p.id, shadows.get(p.id), now)); shadows.set(p.id, now); });
  if (canDoc(docs[0])) push(docs[0].id, items, 0, label);
}
/* An edit that can never be undone (a new revision, a restored version, a sync): the page's memory is brought up to date. */
function noStep(p) { if (p) shadows.set(p.id, snap(p)); histBox = 0; }
function forget(id) { if (id) { stacks.delete(id); shadows.delete(id); } else { stacks.clear(); shadows.clear(); freshLines.clear(); } arrows(); }
/* After a sync: note which steps another phone's change has made impossible, so the message can say so. */
function afterSync() {
  for (const h of stacks.values()) {
    for (const [list, side] of [[h.past, 'a'], [h.future, 'b']]) {
      list.forEach(s => s.items.forEach(it => { const p = docById(it.d); if (!p || !holds(p, it, it[side])) it.remote = true; }));
    }
  }
  for (const id of shadows.keys()) { const p = docById(id); if (p) shadows.set(id, snap(p)); }
  arrows();
}

/* ---------- reading and writing one thing ---------- */
function current(p, it) {
  const sec = it.sid && (p.sections || []).find(s => s.id === it.sid);
  switch (it.t) {
    case 'f': { const [a, b] = it.k.split('.'); return b ? p[a]?.[b] : p[a]; }
    case 'sec': return sec || undefined;
    case 'sf': return sec ? sec[it.k] : undefined;
    case 'line': return sec ? sec.lines.find(l => l.id === it.id) : undefined;
    case 'blk': return p.blocks.find(b => b.id === it.id);
    case 'osec': return p.sections.map(s => s.id).filter(i => it.b.includes(i));
    case 'oblk': return p.blocks.map(b => b.id).filter(i => it.b.includes(i));
  }
}
function holds(p, it, v) {
  if ((it.t === 'sf' || it.t === 'line') && !(p.sections || []).some(s => s.id === it.sid)) return false;
  return eq(norm(it, current(p, it)), norm(it, v));
}
function write(p, it, value) {
  const v = cp(value), put = (list, id) => {
    const i = list.findIndex(x => x.id === id);
    if (v === undefined) { if (i >= 0) list.splice(i, 1); } else if (i >= 0) list[i] = v; else list.splice(Math.min(it.at, list.length), 0, v);
  };
  const reorder = list => { // the things named take the places they held, in the order wanted
    const want = v.map(id => list.find(x => x.id === id)); let n = 0;
    list.forEach((x, i) => { if (v.includes(x.id)) list[i] = want[n++]; });
  };
  switch (it.t) {
    case 'f': { const [a, b] = it.k.split('.'), o = b ? p[a] : p, k = b || a; if (v === undefined) delete o[k]; else o[k] = v; break; }
    case 'sec': put(p.sections, it.sid); break;
    case 'sf': { const s = p.sections.find(x => x.id === it.sid); if (v === undefined) delete s[it.k]; else s[it.k] = v; break; }
    case 'line': { const s = p.sections.find(x => x.id === it.sid); if (s) put(s.lines, it.id); break; }
    case 'blk': put(p.blocks, it.id); break;
    case 'osec': reorder(p.sections); break;
    case 'oblk': reorder(p.blocks); break;
  }
}
function applyStep(s, dir) {
  const val = it => dir < 0 ? it.b : it.a, whole = it => it.t === 'sec' || it.t === 'line' || it.t === 'blk';
  const gone = s.items.filter(it => whole(it) && val(it) === undefined);
  const back = s.items.filter(it => whole(it) && val(it) !== undefined).sort((a, b) => a.at - b.at);
  const rest = s.items.filter(it => !whole(it));
  [...gone, ...back, ...rest].forEach(it => write(docById(it.d), it, val(it)));
}

/* ---------- words ---------- */
const F_NAME = { name: 'Project name', category: 'Category', client: 'Client', clientLabel: 'Client label', date: 'Date', validDays: 'Valid for', templateId: 'Template', mode: 'Bills or options', singlePage: 'Page layout', signatoryId: 'Signed by', bankId: 'Bank account', selectedTier: 'Approved option', studioId: 'Studio project ID', groupId: 'Project group', gstRate: 'GST rate', status: 'Status', items: 'Bills on the invoice',
  'buyer.name': 'Client name', 'buyer.gstin': 'Client GSTIN', 'buyer.address': 'Billing address', 'buyer.state': 'State', 'pdf.title': 'PDF title', 'pdf.copyLabel': 'Copy label', 'pdf.showPayment': 'Payments on the PDF', 'pdf.showSignature': 'Signature', 'pdf.showGst': 'GST line', 'pdf.gstText': 'GST line text', 'pdf.showMinutes': 'Min:Sec column' };
const S_NAME = { name: 'Bill heading', subtitle: 'Note', discountType: 'Discount type', discount: 'Discount', durMode: 'Screen time', durManual: 'Screen time' };
const L_NAME = { desc: 'description', sec: 'seconds', rate: 'rate', amount: 'amount', date: 'date' };
const short = v => { const t = String(v ?? '').replace(/\s+/g, ' ').trim(); return t.length > 28 ? t.slice(0, 27) + '…' : t; };
/* The thing a step is mostly about. */
const mainItem = s => ['line', 'sf', 'sec', 'blk', 'f', 'osec', 'oblk'].map(t => s.items.find(i => i.t === t)).find(Boolean);
const lineChange = (from, to) => ['type', 'desc', 'sec', 'rate', 'amount', 'date'].find(k => !eq(from?.[k], to?.[k]));
function words(s, dir) {
  if (s.label) return s.label;
  const it = mainItem(s), from = dir < 0 ? it.a : it.b, to = dir < 0 ? it.b : it.a, w = dir < 0 ? 'back to' : 'now';
  const p = docById(it.d), tiers = p?.mode === 'tiers';
  if (it.t === 'line') {
    const n = `Line ${it.at + 1}`;
    if (!norm(it, it.b)) return n + ' added';
    if (!norm(it, it.a)) return n + ' deleted';
    const k = lineChange(from, to);
    if (k === 'type') return `${n}, ${w} ${to.type === 'lump' ? 'fixed amount' : 'per second'}`;
    if (k === 'desc') return `${n}, ${w} “${short(to.desc) || 'no description'}”`;
    return `${n} ${L_NAME[k]}, ${w} ${short(to[k]) || 'empty'}`;
  }
  if (it.t === 'sec') return `${tiers ? 'Option' : 'Bill'} ${it.b ? (it.a ? 'changed' : 'deleted') : 'added'}`;
  if (it.t === 'sf') return it.k === 'discount' ? `Discount, ${w} ${short(to) || 'empty'}` : S_NAME[it.k];
  if (it.t === 'blk') return `Note block ${it.b ? (it.a ? 'changed' : 'removed') : 'added'}`;
  if (it.t === 'osec') return tiers ? 'Option moved' : 'Bill moved';
  if (it.t === 'oblk') return 'Note block moved';
  return F_NAME[it.k] || 'Change';
}

/* ---------- the step itself ---------- */
function histStep(dir) {
  if (!histPage()) return;
  const p = curP(), h = stackOf(p.id), from = dir < 0 ? h.past : h.future;
  if (!from.length) return say(dir < 0 ? 'Nothing to undo' : 'Nothing to redo');
  const a = document.activeElement, typing = typingBox(a) && a.closest('#app main') ? a.id : '';
  const openWas = ui.page?.line || '';
  if (typing) a.blur(); // "change" fires first, so a last-used rate is part of the step being undone
  const s = from.pop(); if (!s) return;
  const stale = s.items.find(it => { const d = docById(it.d); return !canDoc(d) || !holds(d, it, dir < 0 ? it.a : it.b); });
  if (stale) {
    if (typing) refocus(typing);
    arrows();
    const what = words(s, dir).split(/,| added| deleted/)[0].toLowerCase();
    return say(`Left as it is: ${what} was changed ${s.items.some(i => i.remote) ? 'on another phone' : 'since'}`);
  }
  const text = (dir < 0 ? 'Undone: ' : 'Redone: ') + words(s, dir);
  closeLine(); // an empty new line goes
  applyStep(s, dir);
  (dir < 0 ? h.future : h.past).push(s);
  [...new Set(s.items.map(i => i.d))].forEach(id => {
    const d = docById(id);
    if (kindOf(d) === 'invoice') recalcInvoice(store, d);
    noStep(d); touchP(d);
  });
  showStep(p, s, dir, typing, openWas);
  say(text);
}
function refocus(id) {
  const el = document.getElementById(id); if (!el || !typingBox(el) || el.disabled) return false;
  el.focus({ preventScroll: true });
  try { el.setSelectionRange(el.value.length, el.value.length); } catch {}
  return true;
}
/* Draws the page again with what changed in sight. The keyboard stays up only if it was up. */
function showStep(p, s, dir, typing, openWas) {
  const own = s.items.filter(i => i.d === p.id);
  const it = mainItem({ items: own.length ? own : s.items }), from = dir < 0 ? it.a : it.b, to = dir < 0 ? it.b : it.a;
  let sel = '', box = '', tabs = ['quote', 'terms', 'pdf', 'pay'];
  const sec = it.sid && p.sections.find(x => x.id === it.sid);
  if (sec) { openState(p); openBill(p, sec.id); }
  if (it.t === 'line') {
    tabs = ['quote'];
    const l = sec?.lines.find(x => x.id === it.id);
    if (l) {
      const k = from && to ? lineChange(from, to) : 'desc', sup = kindOf(p) === 'supervision';
      const key = k === 'desc' ? 'd' : k === 'amount' ? 'amt' : k === 'date' ? 'dt' : k === 'type' ? lineField(l).split('_')[0] : k;
      if (sup) box = `${key}_${l.id}`;
      else if (typing || openWas === l.id) { Object.assign(openState(p), { line: l.id, at: key }); box = `${key}_${l.id}`; }
      sel = `.led[data-l="${l.id}"], .lrow[data-l="${l.id}"], #d_${l.id}`;
    }
  } else if (it.t === 'sf') {
    tabs = ['quote'];
    if (it.k !== 'name') openState(p).tot.add(it.sid);
    box = { name: 'sn_', subtitle: 'ss_', discountType: 'dt_', discount: 'dv_', durMode: 'dm_', durManual: 'dmv_' }[it.k] + it.sid;
    sel = '#' + box;
  } else if (it.t === 'sec') { tabs = ['quote']; if (sec) { box = 'sn_' + sec.id; sel = '#' + box; } }
  else if (it.t === 'blk') {
    tabs = ['terms'];
    box = (from && to && !eq(from.heading, to.heading) ? 'bh_' : 'bi_') + it.id;
    sel = `[data-bind^="blk:${it.id}:"], [data-b="${it.id}"]`;
  } else if (it.t === 'f') {
    const [a, b] = it.k.split('.');
    sel = { mode: '[data-act=mode]', selectedTier: '[data-act=tier]', singlePage: '[data-act=layout]', items: '[data-act=chginv]', groupId: '.gline' }[it.k]
      || `[data-bind="${b ? a : 'p'}:${b || a}"]`;
    if (['name', 'client', 'clientLabel', 'category', 'date', 'validDays', 'studioId'].includes(it.k)) ui.qdet = true;
  } else tabs = [it.t === 'oblk' ? 'terms' : 'quote'];

  const at = () => sel ? document.querySelector('#app main ' + sel.split(', ').join(', #app main ')) : null;
  if (route.name === 'project' && tabs.length === 1) ui.tab = tabs[0];
  render();
  if (route.name === 'project' && sel && !at()) for (const t of tabs) { ui.tab = t; render(); if (at()) break; }
  const el = at();
  if (typing) {
    const id = box || (el && typingBox(el) ? el.id : '') || typing;
    if (refocus(id)) { if (MOUSE.matches) document.getElementById(id).scrollIntoView({ block: 'nearest' }); else reveal(); nextLabel(); return; }
  }
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top < headLine() || r.bottom > innerHeight - 90) el.scrollIntoView({ block: 'center' });
  el.classList.add('fl'); setTimeout(() => el.classList.remove('fl'), 1900);
}

/* ---------- the short line saying what was done ---------- */
let said = '', saidTimer;
function drawSaid() {
  const ttl = document.querySelector('.topbar .ttl'), name = document.querySelector('#tb .tbname');
  if (ttl) {
    let sub = ttl.querySelector('small');
    ttl.classList.toggle('saying', !!said); // the words take the title's place for a moment, so they are not cut off
    if (said) {
      if (!sub) { sub = document.createElement('small'); sub.dataset.made = '1'; ttl.appendChild(sub); }
      if (sub.dataset.was === undefined) sub.dataset.was = sub.textContent;
      sub.textContent = said; sub.classList.add('said');
    } else if (sub?.classList.contains('said')) {
      if (sub.dataset.made) sub.remove(); else { sub.textContent = sub.dataset.was; sub.classList.remove('said'); delete sub.dataset.was; }
    }
  }
  if (name) { name.textContent = said || boxName(); name.classList.toggle('said', !!said); }
}
function hush() { if (!said) return; said = ''; clearTimeout(saidTimer); drawSaid(); }
function say(text) {
  clearTimeout(saidTimer); said = text; drawSaid();
  if (!typingBox(document.activeElement)) toast(text);
  saidTimer = setTimeout(hush, 4000);
}

/* ---------- the arrows and the keyboard icon in the top bar ---------- */
const MAC = /Mac|iP(hone|ad|od)/.test(navigator.platform);
const CMD = MAC ? '⌘' : 'Ctrl', SHIFT = MAC ? '⇧' : 'Shift';
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ARROW = {
  undo: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: svg('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  keys: svg('<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12.5h.01M10 12.5h.01M14 12.5h.01M18 12.5h.01M8 16h8"/>')
};
const arrowBtn = a => `<button class="iconbtn" data-act="${a}" data-keep aria-label="${a === 'undo' ? 'Undo' : 'Redo'}" title="${a === 'undo' ? `Undo (${CMD}+Z)` : `Redo (${MAC ? '⌘+⇧+Z' : 'Ctrl+Y'})`}">${ARROW[a]}</button>`;
function arrows() {
  const h = typeof route !== 'undefined' && store && curP() ? stacks.get(curP().id) : null;
  for (const [a, list] of [['undo', h?.past], ['redo', h?.future]]) document.querySelectorAll(`[data-act=${a}]`).forEach(b => b.setAttribute('aria-disabled', !list?.length));
}
/* A tablet or computer: the keys matter with a mouse, or on a tablet once a real keyboard has been used. Never on a phone. */
let realKeys = false;
const TABLET = matchMedia('(min-width: 768px) and (min-height: 501px)');
const keysIcon = () => MOUSE.matches || (realKeys && TABLET.matches);
function drawKeysIcon() {
  const bar = document.querySelector('.topbar-in'); if (!bar || !keysIcon() || bar.querySelector('[data-act=keys]')) return;
  const more = bar.querySelector('[data-act=pmenu]');
  const html = `<button class="iconbtn" data-act="keys" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)">${ARROW.keys}</button>`;
  if (more) more.insertAdjacentHTML('beforebegin', html); else bar.insertAdjacentHTML('beforeend', html);
}
/* Called by render() once the page is on screen. */
function histDraw() {
  const bar = document.querySelector('.topbar-in');
  if (route.name === 'project' || route.name === 'invoice') {
    const p = curP();
    if (p && !canDoc(p)) forget(p.id);
    if (p && histPage()) {
      watch(p);
      const more = bar?.querySelector('[data-act=pmenu]'), html = arrowBtn('undo') + arrowBtn('redo');
      if (more) more.insertAdjacentHTML('beforebegin', html); else bar?.insertAdjacentHTML('beforeend', html);
      bar?.parentNode.classList.add('hist');
    }
  }
  drawKeysIcon();
  drawSaid();
  arrows();
  barEnd();
}

/* ================= the bar just above the keyboard (touch) ================= */
const BAR_H = 52;
const kbKey = () => 'vfxq.kbh.' + innerWidth;
/* The phone's keyboard, measured once seen and remembered for this width; 45% of the height before that. */
function kbHeight() {
  const vv = window.visualViewport, pad = document.getElementById('pad');
  if ((!pad || pad.hidden) && vv && (vv.scale || 1) <= 1.01 && innerHeight - vv.height > 120) {
    const h = Math.round(innerHeight - vv.height);
    try { localStorage.setItem(kbKey(), h); } catch {}
    return h;
  }
  let k = 0; try { k = +localStorage.getItem(kbKey()); } catch {}
  return k > 120 && k < innerHeight * .7 ? k : Math.round(innerHeight * .45);
}
const tbNode = () => document.getElementById('tb');
const barUp = () => !!tbNode() && !tbNode().hidden;
const barTop = () => barUp() ? tbNode().getBoundingClientRect().top : 0;
function barNode() {
  let tb = tbNode(); if (tb) return tb;
  tb = document.createElement('div'); tb.id = 'tb'; tb.hidden = true; tb.setAttribute('data-keep', ''); tb.setAttribute('role', 'toolbar'); tb.setAttribute('aria-label', 'Typing');
  tb.innerHTML = `${arrowBtn('undo')}${arrowBtn('redo')}<span class="tbname"></span>
    <button type="button" class="btn tbnav" data-act="prevbox" tabindex="-1"></button><button type="button" class="btn on tbnav" data-act="nextbox" tabindex="-1"></button>
    <button type="button" class="tbdone" data-act="tbdone" tabindex="-1">Done</button>`;
  document.body.appendChild(tb);
  return tb;
}
/* The box's own words, without the "Line 3 ·" the pad used to carry elsewhere. */
function boxName() {
  const el = document.activeElement; if (!typingBox(el)) return '';
  if (el.closest('.line.led')) return lineNav()?.title || '';
  return el.closest('label')?.childNodes[0]?.textContent.trim() || el.getAttribute('aria-label') || el.placeholder || '';
}
function barPlace() {
  const tb = tbNode(); if (!tb || tb.hidden) return;
  const pad = document.getElementById('pad'), vv = window.visualViewport, padUp = pad && !pad.hidden;
  const seen = vv && vv.height * (vv.scale || 1) < innerHeight - 120;
  const edge = padUp ? innerHeight - pad.offsetHeight : seen ? vv.offsetTop + vv.height : innerHeight - kbHeight();
  tb.style.top = Math.round(Math.max(edge - BAR_H, 60)) + 'px'; // never up over the top bar, however tall a keyboard says it is
}
/* While the bar is up, our pad is as tall as the phone's keyboard, so the bar stays put between the two. */
function barFit() {
  const pad = document.getElementById('pad');
  if (pad) {
    const tall = barUp() && innerHeight > 500;
    pad.classList.toggle('tall', tall);
    pad.style.height = tall ? Math.max(240, kbHeight()) + 'px' : '';
    if (!pad.hidden) document.documentElement.style.setProperty('--padh', pad.offsetHeight + 'px');
  }
  barPlace();
}
function barShow(el) {
  const tb = barNode(); clearTimeout(barTimer);
  tb.hidden = false; document.body.classList.add('barup');
  tb.classList.toggle('desc', el.id.startsWith('d_') && !!el.closest('.line.led'));
  barFit(); arrows(); drawSaid();
}
function barHide() {
  const tb = tbNode(); if (tb) tb.hidden = true;
  document.body.classList.remove('barup');
  barFit();
}
let barTimer;
const barBox = el => !MOUSE.matches && !realKeys && typingBox(el) && !!el.closest('#app main') && histPage();
function barEnd() { clearTimeout(barTimer); barTimer = setTimeout(() => { if (!barBox(document.activeElement)) barHide(); }, 200); }
document.addEventListener('focusin', e => {
  const el = e.target;
  if (el.closest?.('#tb, #pad')) return;
  if (typingBox(el)) { boxSession++; hush(); }
  if (barBox(el)) barShow(el); else if (barUp()) barHide();
});
document.addEventListener('focusout', barEnd);
window.visualViewport?.addEventListener('resize', () => { if (!MOUSE.matches && typingBox(document.activeElement)) kbHeight(); barFit(); });
window.visualViewport?.addEventListener('scroll', barPlace); // the iPhone panned: only the bar follows
window.addEventListener('resize', barFit);
document.addEventListener('input', e => { if (typingBox(e.target)) hush(); }, true);

/* ================= computer keys ================= */
function kbdList() {
  const k = (...keys) => keys.map(x => `<kbd>${x}</kbd>`).join(' ');
  const rows = [
    ['On a quote or bill', [['Undo', k(CMD, 'Z')], ['Redo', MAC ? k('⌘', '⇧', 'Z') : `${k('Ctrl', 'Y')} or ${k('Ctrl', 'Shift', 'Z')}`]]],
    ['Anywhere', [['Close what is open', k('Esc')], ['Next or previous control', `${k('Tab')} or ${k(SHIFT, 'Tab')}`], ['This list, when not typing', k('?')]]],
    ['In a bill line', [['Next box, then the next line', k('Enter')], ['Box before', k(SHIFT, 'Enter')], ['Down and up the suggestions', `${k('↓')} ${k('↑')}`], ['Pick the suggestion', k('Enter')]]],
    ['In a pop-up form', [['Next box, then the main button', k('Enter')], ['Main button, from long text', k(CMD, 'Enter')]]]
  ];
  return rows.map(([h, r]) => `<h3 class="keysh">${h}</h3><dl class="keys">${r.map(([t, keys]) => `<dt>${t}</dt><dd>${keys}</dd>`).join('')}</dl>`).join('');
}
function openKeys() { openSheet(`<h2>Keyboard shortcuts</h2><div id="keylist">${kbdList()}</div><div class="acts"><button class="btn" data-act="closesheet">Close</button></div>`); }

document.addEventListener('keydown', e => {
  // only a real keyboard has these keys: a tablet then shows the list's icon, and needs no bar
  if (!MOUSE.matches && !realKeys && ['Tab', 'Escape', 'Control', 'Meta', 'ArrowUp', 'ArrowDown'].includes(e.key) && TABLET.matches) { realKeys = true; drawKeysIcon(); barHide(); }
  if (e.isComposing || typeof store === 'undefined' || !unlocked()) return;
  const k = String(e.key).toLowerCase(), layer = topLayer();
  if ((e.ctrlKey || e.metaKey) && !e.altKey && (k === 'z' || (k === 'y' && !MAC))) {
    if (layer || !histPage()) return; // a sheet, and every other page, keeps the browser's own undo
    e.preventDefault(); histStep(k === 'y' || e.shiftKey ? 1 : -1); return;
  }
  if (e.key === '?' && !layer && !e.target.matches?.('input:not([type=checkbox]):not([type=radio]), textarea, select')) { e.preventDefault(); openKeys(); }
});
/* shake to undo, or Undo in the browser's menu, while in a box */
document.addEventListener('beforeinput', e => {
  if (!/^history(Undo|Redo)$/.test(e.inputType) || !e.cancelable || !e.target.closest?.('#app main') || !histPage()) return;
  e.preventDefault(); histStep(e.inputType === 'historyUndo' ? -1 : 1);
});
