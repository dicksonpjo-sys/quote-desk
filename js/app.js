/* VishwaaFX Quote Desk — interface */
'use strict';

let store;
let route = { name: 'home', kind: 'quote' };
const ui = { cat: 'All', q: '', status: 'All', tab: 'quote', kind: 'quote', sort: (() => { try { return localStorage.getItem('vfxq.sort') || 'updated'; } catch { return 'updated'; } })() };
const KIND = { invoice: { name: 'Final Bills', one: 'bill', New: '' }, quote: { name: 'Project Quotes', one: 'quote', New: 'New quote' }, supervision: { name: 'On-Site Supervision', one: 'bill', New: 'New bill' } };
let syncState = 'local';
const $app = () => document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IN_ARTIFACT = /claude\.ai|claudeusercontent|anthropic/.test(location.hostname);

const I = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>',
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 10l5-3v10l-5-3z"/><rect x="3" y="6" width="12" height="12" rx="2"/></svg>',
  filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18M6 12h12M10 19h4"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 10a4 4 0 0 1-.5 8z"/></svg>',
  building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V5l8-2v18M12 9h8v12M4 21h16M8 9h.01M8 13h.01M8 17h.01M16 13h.01M16 17h.01"/></svg>',
  hash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/></svg>',
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 8h6"/></svg>',
  layout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>',
  percent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M19 5L5 19"/><circle cx="7" cy="7" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
  bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-6 9 6zM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M4 20h16"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0M16 5.2a3.2 3.2 0 0 1 0 5.8M18 14.6a6 6 0 0 1 3 5.4"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'
};

/* ---------------- state helpers ---------------- */
const ACT = {}; // every tap handler, by data-act name
const curP = () => store.projects.find(p => p.id === route.id);
const secOf = (p, id) => p.sections.find(s => s.id === id);
let saveTimer;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveLocal(store); refreshPane(); scheduleSync(); }, 400);
}
/* View only accounts (v1.3.1): quotes open and PDFs preview, nothing can be changed. */
const readOnly = () => Drive.isConnected() && store.meta.syncMode === 'view';
const LOCK_OK = new Set(['lockauth', 'locksetup', 'lockcid', 'lockcidreset', 'studiopaste', 'studiocheck', 'studioswitch', 'studiomine', 'studioback', 'closesheet', 'confirmok']); // v1.11.0
const VIEW_OK = new Set(['opengroup', 'projpdf', 'expandall', 'viewver', 'compare', 'back', 'cat', 'closesheet', 'closeviewer', 'confirmok', 'connect', 'disconnect', 'drivebackups', 'export', 'kind', 'open', 'openbill', 'opentot', 'openinv', 'openq', 'pdf', 'invpdf', 'allpages', 'reauth', 'sharepdf', 'syncnow', 'syncpill', 'tab', 'setsec', 'setitem', 'settheme', 'filter', 'setstatus', 'setsort', 'studiopaste', 'studiocheck', 'studioswitch', 'studiomine', 'studioback', 'lockcid', 'lockcidreset', 'keys']);
/* what the screens call the thing in the hand: a mouse means it is not a phone (card T25, D4) */
const dev = () => MOUSE.matches ? 'device' : 'phone';
let edits = 0; // v1.12.5: tells a running sync that something was edited after it began
function touchP(p) { p.updatedAt = nowISO(); edits++; record(p); persist(); }
function touchS() { store.settings.updatedAt = nowISO(); edits++; persist(); }

function toast(msg, ms = 2600, undo) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
  if (undo) {
    const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { t.remove(); undo(); };
    t.classList.add('act'); t.setAttribute('data-keep', ''); t.appendChild(b); ms = 6000;
  }
  document.body.appendChild(t); setTimeout(() => t.remove(), ms);
}

/* ---------------- open bills and folded totals (v1.12.0) ----------------
   The bill last opened on each quote is remembered on this device only, never in the synced store.
   Bills opened on a page stay open until the page is left. */
const BILL_KEY = 'vfxq.bill';
const lastBills = () => { try { return JSON.parse(localStorage.getItem(BILL_KEY) || '{}') || {}; } catch { return {}; } };
function markBill(pid, sid) { try { localStorage.setItem(BILL_KEY, JSON.stringify({ ...lastBills(), [pid]: sid })); } catch {} }
function openBill(p, sid) { openState(p).open.add(sid); markBill(p.id, sid); }
function openState(p) {
  if (ui.page?.id !== p.id) ui.page = { id: p.id, open: new Set(), tot: new Set(), line: null, at: '' };
  const has = id => p.sections.some(x => x.id === id);
  if (p.sections.length && ![...ui.page.open].some(has)) { const last = lastBills()[p.id]; ui.page.open.add(has(last) ? last : p.sections[0].id); }
  return ui.page;
}

/* ---------------- routing ---------------- */
const SETTINGS_ROUTES = new Set(['settings', 'blocks', 'templates']);
const isSubSetting = r => r.name === 'blocks' || r.name === 'templates' || (r.name === 'settings' && !!r.sec);
/* One step up: item → its list, Change studio and Sign-in setup → Sync & account, everything else → the Settings list. */
function parentOf(r) {
  if (r.item) return r.sec ? { name: r.name, sec: r.sec } : { name: r.name };
  if (r.sec === 'studio' || r.sec === 'signin') return { name: 'settings', sec: 'drive' };
  return { name: 'settings' };
}
const samePage = (a, b) => a.name === b.name && (a.sec || '') === (b.sec || '') && (a.item || '') === (b.item || '');
function go(r, push = true) {
  // a tap in the list beside an open page swaps that page: history stays "list, then the page" (v1.12.0)
  const swap = push && fromPane && !listRoute() && route.name !== 'new';
  if (push && !swap && SETTINGS_ROUTES.has(route.name)) try { history.replaceState({ ...route, y: window.scrollY }, ''); } catch {}
  if (isSubSetting(r)) r = { ...r, up: swap ? !!route.up && samePage(parentOf(route), { name: 'settings' }) : samePage(parentOf(r), route) }; // "up": the page before this one in history is its parent
  if (swap && samePage(r, route) && r.id === route.id) return;
  route = r;
  try { sessionStorage.setItem('vfxq.route', JSON.stringify(r)); } catch {}
  if (push) try { history[swap ? 'replaceState' : 'pushState'](r, ''); } catch {}
  render(true);
}
window.addEventListener('popstate', e => {
  closeSheet(); ACT.closeviewer(); route = e.state || { name: 'home', kind: 'quote' }; if (route.kind) ui.kind = route.kind;
  try { sessionStorage.setItem('vfxq.route', JSON.stringify(route)); } catch {}
  render(true); if (route.y) window.scrollTo(0, route.y);
});

/* ---------------- sign-in lock (v1.3.2) ----------------
   The app is public code, so nothing opens until a Google account that can open the studio data
   (the studio account, or anyone on its Who has access list) has been checked against Drive on this browser.
   A checked browser keeps working offline for up to 30 days without a new check. */
const GATE_KEY = 'vfxq.allowed', GATE_DAYS = 30;
const gateGet = () => { try { return JSON.parse(localStorage.getItem(GATE_KEY) || 'null'); } catch { return null; } };
const gateSet = email => { try { localStorage.setItem(GATE_KEY, JSON.stringify({ email, at: Date.now() })); } catch {} };
const gateClear = () => { try { localStorage.removeItem(GATE_KEY); } catch {} };
let lockMsg = '', lockBtn = '', lockSetup = false, studioErr = false;
/* v1.11.0: the studio's name on screens: VishwaaFX for the default studio, the folder's name for a linked one. */
const studioName = () => Drive.studio()?.name || (isDemo() ? 'demo' : 'VishwaaFX');
const demoPill = () => isDemo() ? '<span class="demopill">DEMO</span>' : '';
function unlocked() {
  const g = gateGet();
  if (!g || !Drive.isConnected()) return false;
  const who = Drive.user()?.email;
  if (who && who !== g.email) return false; // switched to another account: check it first
  return Date.now() - g.at < GATE_DAYS * 864e5;
}
/* After every sync: keep the browser open for allowed accounts, lock and wipe for the rest. */
function applyGate() {
  const mode = store.meta.syncMode, who = store.meta.syncAccount;
  if (['owner', 'shared', 'view', 'move'].includes(mode) && who) { gateSet(who); lockMsg = ''; return true; }
  if (mode === 'noaccess') {
    gateClear(); store = emptyStore(); store.meta = { syncMode: 'noaccess', syncAccount: who }; saveLocal(store); route = { name: 'home', kind: 'quote' };
    lockBtn = 'Sign in with another account';
    lockMsg = isDemo() && !Drive.studio()
      ? `<b>${esc(who || 'This account')}</b> has no demo studio on this phone yet. Nothing was written to Drive. Use your own Drive, or connect a studio you were given a link to.`
      : `<b>${esc(who || 'This account')}</b> does not have access to the ${esc(studioName())} studio data. Ask ${esc(Drive.owner())} to add it, or sign in with another account.`;
  }
  return false;
}
function lockView() {
  const connected = Drive.isConnected(), online = navigator.onLine;
  const who = Drive.user()?.email;
  let msg, btn;
  if (lockMsg) { msg = lockMsg; btn = `<button class="btn primary" data-act="lockauth">${lockBtn}</button>`; }
  else if (!online) { msg = 'Connect to the internet once so this account can be checked.'; btn = ''; }
  else if (connected && Drive.token() && !Drive.needsUpgrade()) { msg = `Checking access${who ? ' for <b>' + esc(who) + '</b>' : ''}…`; btn = `<button class="btn" data-act="lockauth">Use another account</button>`; }
  else if (!Drive.clientId()) { msg = `This copy has no Google sign-in set up yet. Add its Client ID below${isDemo() ? ' (the demo has its own, made in its own Google project)' : ''}.`; btn = ''; }
  else { msg = `Only ${esc(studioName())} studio accounts can open this app. Sign in with your Google account to continue.`; btn = `<button class="btn primary" data-act="lockauth">Sign in with Google</button>`; }
  const noaccess = store.meta?.syncMode === 'noaccess' && connected;
  const studios = noaccess ? `<div class="stack" style="text-align:left"><div class="muted" style="font-size:12.5px">${isDemo() && !Drive.studio() ? 'This account has no demo studio yet.' : 'This account is not part of the ' + esc(studioName()) + ' studio.'} You can connect a studio you were given a link to, or start your own.</div>
      <button class="btn" data-act="studiopaste">Connect another studio</button><button class="btn" data-act="studiomine">Use my own Drive</button>
      ${Drive.studio() && !isDemo() ? `<button class="btn ghost" data-act="studioback">Back to the default studio</button>` : ''}</div>` : '';
  const showSetup = lockSetup || !Drive.clientId();
  const setup = `<button class="btn ghost sm" data-act="locksetup" style="justify-self:center">${showSetup ? 'Hide' : 'Set up this copy'}</button>
    ${showSetup ? `<div class="stack" style="text-align:left">
      <div class="muted" style="font-size:12.5px">Every copy of this app hosted at its own address needs its own Google sign-in Client ID, made in the owner's Google Cloud (see SETUP.md).</div>
      <label class="f">Google OAuth Client ID<input type="text" id="cid" value="${esc(Drive.clientId())}" placeholder="xxxxxxxx.apps.googleusercontent.com"></label>
      <div class="f" style="font-size:12px">Add this as the authorised redirect URI and JavaScript origin<div class="codebox">${esc(Drive.redirectUri())}</div><div class="codebox">${esc(location.origin)}</div></div>
      <div class="row"><button class="btn ${btn.includes('primary') ? '' : 'primary'}" data-act="lockcid">Save</button><button class="btn" data-act="lockcidreset">Use the built-in one</button></div></div>` : ''}`;
  return `<main class="wrap lock"><section class="card stack" style="text-align:center;margin-top:12vh">
    <img src="icons/mark.png" alt="" style="width:56px;height:56px;margin:0 auto">
    <h2 style="justify-content:center">VishwaaFX Quote Desk${demoPill()}</h2>
    <div class="muted" style="font-size:14px">${msg}</div>${btn}${studios}${setup}
    <div class="muted" style="font-size:12px">Accounts are added by the studio account in Settings → Who has access.</div></section></main>`;
}

/* ---------------- rail and list pane (v1.12.0, spec 3.5) ----------------
   Sideways phone and tablet: the bottom bar becomes a left rail on every page. From 1024 px the list stays
   beside the open quote, project page, final bill or settings page. Both are added and taken away around
   <main>, which is never redrawn for it: turning the device keeps what is open and typed. Drawing the pane
   only reads the store; it never syncs or saves. */
const RAIL = matchMedia('(min-width: 768px), (max-height: 500px) and (orientation: landscape)');
const TWO = matchMedia('(min-width: 1024px)');
let shell = { bar: false, key: '', list: false };
let fromPane = false;
/* 'quote' / 'supervision' / 'invoice' / 'settings': the list this page belongs to; '' for the New page. */
const paneKey = () => SETTINGS_ROUTES.has(route.name) ? 'settings' : ['home', 'project', 'group', 'invoice'].includes(route.name) ? ui.kind : '';
/* Seconds as they are counted: 7.5 stays 7.5 (inr() rounds to whole rupees). */
const secText = v => { const [w, f] = String(round2(v)).split('.'); return inr(w) + (f ? '.' + f : ''); };
const listRoute = () => route.name === 'home' || (route.name === 'settings' && !route.sec);
const paneY = () => ui.paneY || (ui.paneY = {});
function markPane(pane) {
  let q = '';
  if (shell.key === 'settings') {
    const sec = route.name !== 'settings' ? '' : ['studio', 'signin'].includes(route.sec) ? 'drive' : route.sec;
    q = sec ? `[data-act=setsec][data-v="${sec}"]` : `[data-act=go][data-r="${route.name}"]`;
  } else if (route.name === 'group') q = `[data-act=opengroup][data-v="${route.id}"]`;
  else {
    const id = route.name === 'invoice' && shell.key !== 'invoice' ? route.from || curP()?.quoteId : route.id;
    q = `.rowq[data-id="${id}"], .grow-q[data-id="${id}"]`;
  }
  pane.querySelectorAll(q).forEach(e => { e.classList.add('sel'); e.setAttribute('aria-current', 'true'); });
}
function drawPane() {
  const app = $app();
  let pane = app.querySelector(':scope > aside.pane');
  const want = TWO.matches && shell.key && !shell.list;
  if (!want) return pane?.remove();
  const y = pane ? pane.scrollTop : paneY()[shell.key] || 0;
  const v = shell.key === 'settings' ? VIEWS.settings(true) : VIEWS.home();
  if (!pane) { pane = document.createElement('aside'); pane.className = 'pane'; app.appendChild(pane); pane.addEventListener('scroll', () => { paneY()[pane.dataset.key] = pane.scrollTop; }, { passive: true }); }
  pane.dataset.key = shell.key;
  pane.setAttribute('aria-label', v.title);
  pane.innerHTML = `<div class="pane-h">${esc(v.title)}</div>${v.body}`;
  pane.scrollTop = y;
  markPane(pane);
}
/* Redraws the list beside a page without touching the page: after a sync or a save. */
function refreshPane() {
  if (!unlocked()) return;
  const pane = $app().querySelector(':scope > aside.pane');
  if (pane && !pane.contains(document.activeElement)) drawPane();
}
/* Filter and category taps: with the list beside a page, only the list is redrawn. */
const relist = () => $app().querySelector(':scope > aside.pane') ? drawPane() : render();
function drawRail() {
  const app = $app(), nav = app.querySelector(':scope > nav.bar');
  if (!shell.bar && !RAIL.matches) return nav?.remove();
  if (!nav) app.insertAdjacentHTML('beforeend', barHtml());
}
function drawShell() { if (unlocked()) { drawRail(); drawPane(); } }
RAIL.addEventListener('change', drawShell);
TWO.addEventListener('change', drawShell);

/* ---------------- render ---------------- */
function render(resetScroll = false) {
  if (!unlocked()) { closeSheet(); ACT.closeviewer?.(); $app().innerHTML = lockView(); document.body.classList.remove('readonly', 'shell', 'listed', 'detail', 'has-bar'); return; }
  const y = window.scrollY;
  const held = byKey && MOUSE.matches && $app().contains(document.activeElement) ? markOf(document.activeElement) : '';
  if (shell.list && shell.key && TWO.matches) paneY()[shell.key] = y; // the list's place, carried into the pane
  const oldPane = $app().querySelector(':scope > aside.pane'), oldPaneY = oldPane?.scrollTop;
  if (route.name !== 'project' || ui.page?.id !== route.id) { closeLine(); ui.page = null; }
  const v = VIEWS[route.name] ? VIEWS[route.name]() : VIEWS.home();
  const was = shell;
  shell = { bar: !!v.bar, key: paneKey(), list: listRoute() };
  if (oldPane) paneY()[oldPane.dataset.key] = oldPaneY;
  $app().innerHTML = `
    <header class="topbar"><div class="topbar-in">
      ${v.back ? `<button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button>` : `<img class="mark" src="icons/mark.png" alt="VishwaaFX">`}
      <div class="ttl">${esc(v.title)}${v.sub ? `<small>${esc(v.sub)}</small>` : ''}</div>
      ${demoPill()}${syncPill()}
      ${v.right || ''}
    </div></header>
    <main class="wrap">${v.body}</main>
    ${v.bottom || ''}
    ${shell.list && shell.key ? `<p class="pick">Pick a ${shell.key === 'settings' ? 'setting' : KIND[shell.key].one} to see it here</p>` : ''}`;
  document.body.classList.add('shell');
  document.body.classList.toggle('listed', shell.list && !!shell.key);
  document.body.classList.toggle('detail', !shell.list && !!shell.key);
  drawShell();
  // with two panes a list keeps its place when a page was open beside it; a phone starts at the top, as before
  const back = TWO.matches && shell.list && !was.list && was.key === shell.key ? paneY()[shell.key] || 0 : 0;
  window.scrollTo(0, resetScroll ? back : y);
  document.body.classList.toggle('readonly', readOnly());
  document.body.classList.toggle('has-bar', !!v.bar);
  if (readOnly()) document.querySelectorAll('main [data-bind], main [data-draft]').forEach(f => { f.disabled = true; });
  refresh();
  histDraw();
  prepKeys($app());
  // computer keyboard: the cursor stays on what it was on, or lands on the new page, so the ring is never lost
  if (byKey && MOUSE.matches && (document.activeElement === document.body) && !focusMark(resetScroll ? '' : held, $app())) $app().querySelector('.topbar button.iconbtn, main button, main [tabindex="0"]')?.focus({ preventScroll: true });
  typingEnd(); // the box that had the cursor may be gone
  if (route.name === 'settings' && route.sec === 'access') showShared();
}

document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('qdet')) ui.qdet = e.target.open; }, true);
function syncPill() {
  const map = {
    local: ['local', 'On this device'], ok: ['ok', 'Synced'], busy: ['busy', 'Syncing…'],
    off: ['off', 'Reconnect Drive'], err: ['off', 'Sync failed'], offline: ['local', 'Offline · saved']
  };
  const [cls, label] = map[syncState] || map.local;
  const who = Drive.user()?.email;
  return `<button class="sync ${cls}" data-act="syncpill" title="Google Drive sync${who ? ' · ' + esc(who) : ''}"><i></i>${label}</button>`;
}
function setSync(s) { syncState = s; const el = document.querySelector('.sync'); if (el) el.outerHTML = syncPill(); }

/* computed values that update while typing */
function calc(key) {
  const p = curP(); const [k, a, b] = key.split(':');
  const sec = p && a ? secOf(p, a) : null;
  switch (k) {
    case 'lamt': { const l = sec?.lines.find(x => x.id === b); return l ? rs(lineAmount(l)) : ''; }
    case 'sgross': return rs(secGross(sec));
    case 'sdisc': return '− ' + rs(secDiscount(sec));
    case 'snet': return rs(secNet(sec));
    case 'sdur': { const d = secDuration(sec); return d ? `${d} sec · ${mmss(d)}` : '—'; }
    case 'ptotal': return rs(projectValue(p));
    case 'precv': return rs(payBook(store, p).received);
    case 'ppend': return balText(payBook(store, p));
    case 'padv': { const b = payBook(store, p); return b.advance > 0 ? 'Advance received ' + rs(b.advance) : ''; }
    case 'sfold': {
      const d = secDuration(sec);
      return [p.mode === 'tiers' ? 'Option total' : 'Bill total', secDiscount(sec) ? 'after discount' : '', d ? mmss(d) : ''].filter(Boolean).join(' · ');
    }
    case 'pvalid': return fmtDate(validTill(p));
    case 'pno': return quoteNo(store, p);
    case 'psum1': return [p.client, kindOf(p) === 'supervision' ? '' : p.category].filter(Boolean).join(' · ') || '—';
    case 'psum2': return kindOf(p) === 'supervision' ? fmtDate(p.date) : `${fmtDate(p.date)} · valid till ${fmtDate(validTill(p))}`;
    case 'ino': return invoiceNo(store, p) === 'Draft' ? 'Draft · number given when issued' : invoiceNo(store, p);
    case 'itx': return inr2(p.totals.taxable);
    case 'icg': return inr2(p.totals.cgst);
    case 'isg': return inr2(p.totals.sgst);
    case 'iig': return inr2(p.totals.igst);
    case 'ird': return (p.totals.roundOff > 0 ? '+ ' : '− ') + inr2(Math.abs(p.totals.roundOff));
    case 'igr': return rs(p.totals.grand);
    case 'iwords': return amountInWords(p.totals.grand);
    case 'ilcg': return `CGST @ ${rateHalf(p)}%`;
    case 'ilsg': return `SGST @ ${rateHalf(p)}%`;
    case 'ilig': return `IGST @ ${num(p.gstRate)}%`;
    case 'isup': return p.supply === 'intra' ? `Same state: CGST ${rateHalf(p)}% + SGST ${rateHalf(p)}%` : `Other state: IGST ${num(p.gstRate)}%`;
    case 'hint': {
      const l = sec?.lines.find(x => x.id === b); if (!l || l.type !== 'rate' || !l.desc.trim()) return '';
      const h = rateHistory(store, l.desc, p.category, p.id);
      if (!h || h.rate === num(l.rate)) return '';
      return `Last used ₹${inr(h.rate)}/sec · ${h.project}${num(l.rate) ? '' : ' — tap to use'}`;
    }
    default: return '';
  }
}
function refresh() {
  nextLabel();
  const ttl = route.name === 'project' && document.querySelector('.topbar .ttl');
  if (ttl && curP()) ttl.firstChild.textContent = curP().name; // the name is typed inside Edit details (v1.12.0)
  const named = document.querySelector('main [data-title]');
  if (named) document.querySelector('.topbar .ttl').firstChild.textContent = named.value.trim() || named.dataset.title;
  document.querySelectorAll('[data-calc]').forEach(el => { const v = calc(el.dataset.calc); if (el.textContent !== v) el.textContent = v; });
  document.querySelectorAll('[data-show]').forEach(el => {
    const [k, id] = el.dataset.show.split(':'); const p = curP(); const sec = p && secOf(p, id);
    if (k === 'durwarn') el.hidden = !(sec && sameDurWarning(sec));
    if (k === 'disc') el.hidden = !(sec && secDiscount(sec) !== 0);
    if (k === 'icg') el.hidden = !(p && p.supply === 'intra');
    if (k === 'iig') el.hidden = !(p && p.supply !== 'intra');
    if (k === 'ird') el.hidden = !(p && p.totals && p.totals.roundOff !== 0);
  });
}

/* ---------------- binding ---------------- */
function target(path) {
  const parts = path.split(':'); const p = curP(); const s = store.settings;
  switch (parts[0]) {
    case 'p': return { obj: p, key: parts[1], scope: 'p' };
    case 'pdf': return { obj: p.pdf, key: parts[1], scope: 'p' };
    case 'buyer': return { obj: p.buyer, key: parts[1], scope: 'p' };
    case 'sec': return { obj: secOf(p, parts[1]), key: parts[2], scope: 'p' };
    case 'pay': return { obj: secOf(p, parts[1]).pay, key: parts[2], scope: 'p' };
    case 'ln': return { obj: secOf(p, parts[1]).lines.find(l => l.id === parts[2]), key: parts[3], scope: 'p' };
    case 'blk': return { obj: p.blocks.find(b => b.id === parts[1]), key: parts[2], scope: 'p' };
    case 'set': { let o = s; const ks = parts[1].split('.'); while (ks.length > 1) o = o[ks.shift()]; return { obj: o, key: ks[0], scope: 's' }; }
    case 'lib': return { obj: s.blocks.find(b => b.id === parts[1]), key: parts[2], scope: 's' };
    case 'tpl': return { obj: s.templates.find(t => t.id === parts[1]), key: parts[2], scope: 's' };
    case 'sig': return { obj: s.signatories.find(t => t.id === parts[1]), key: parts[2], scope: 's' };
    case 'bank': return { obj: s.banks.find(t => t.id === parts[1]), key: parts[2], scope: 's' };
    case 'cattpl': return { obj: s.categoryTemplate, key: parts.slice(1).join(':'), scope: 's' };
  }
  return null;
}
function applyBind(el) {
  if (readOnly()) return;
  const t = target(el.dataset.bind); if (!t || !t.obj) return;
  const cp = curP(); if (t.scope === 'p' && cp && kindOf(cp) === 'invoice' && cp.status !== 'Draft') return; // issued and cancelled bills are locked
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.dataset.lines !== undefined) v = String(v).split('\n').map(x => x.trim()).filter(Boolean);
  if (el.dataset.int !== undefined) v = num(v);
  t.obj[t.key] = v;
  histBox = typingBox(el) ? boxSession : 0; // all typing in one box is one step
  if (t.scope === 'p' && cp && kindOf(cp) === 'invoice') recalcInvoice(store, cp);
  if (t.scope === 'p') touchP(curP()); else touchS();
}

document.addEventListener('input', e => {
  const el = e.target.closest('[data-bind]'); if (!el) return;
  if (el.type === 'checkbox' || el.tagName === 'SELECT') return; // handled on change
  applyBind(el); refresh();
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-bind]'); if (!el) return;
  applyBind(el);
  if (el.dataset.bind.startsWith('ln:') && el.dataset.bind.endsWith(':desc')) autoRate(el);
  if (el.dataset.re !== undefined) render(); else refresh();
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  if (!unlocked() && !LOCK_OK.has(el.dataset.act)) return;
  if (el.tagName !== 'INPUT') e.preventDefault();
  if (readOnly() && !VIEW_OK.has(el.dataset.act) && !(el.dataset.act === 'go' && el.dataset.r !== 'new')) return toast(`View only access. Ask ${Drive.owner()} for Editor access to change quotes.`, 3500);
  fromPane = !!el.closest('aside.pane');
  // tapping the quote that is already open beside the list changes nothing (not even its tab)
  if (fromPane && el.classList.contains('sel') && !SETTINGS_ROUTES.has(route.name) && route.name !== 'invoice') return;
  try { fn(el, e); } finally { fromPane = false; }
});

function autoRate(el) {
  const [, sid, lid] = el.dataset.bind.split(':'); const p = curP(); const l = secOf(p, sid).lines.find(x => x.id === lid);
  if (l.type !== 'rate' || num(l.rate)) return;
  const h = rateHistory(store, l.desc, p.category, p.id);
  if (h) { l.rate = String(h.rate); histBox = typingBox(el) ? boxSession : 0; touchP(p); const inp = document.getElementById('rate_' + lid); if (inp) inp.value = l.rate; refresh(); }
}

/* ---------------- sheets & confirm (no native dialogs) ---------------- */
function openSheet(html) {
  const was = document.getElementById('sheet'), inside = was?.contains(document.activeElement) ? markOf(document.activeElement) : '';
  if (!was) sheetBack = markOf(document.activeElement); // closing returns there; a sheet opened from a sheet keeps the first
  was?.remove(); document.getElementById('ask')?.remove();
  const o = document.createElement('div'); o.className = 'overlay'; o.id = 'sheet';
  o.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  o.addEventListener('click', e => { if (e.target === o) closeSheet(); });
  document.body.appendChild(o);
  prepKeys(o);
  if (!focusMark(inside, o)) focusSheet(o);
}
function closeSheet() {
  const o = document.getElementById('sheet'); if (!o) return;
  o.remove(); document.getElementById('ask')?.remove(); typingEnd();
  const back = sheetBack; // after the action that closed it has redrawn the page
  setTimeout(() => { if (!topLayer()) focusMark(back); }, 0);
}
let pendingConfirm = null;
function confirmBox(title, msg, okLabel, fn, danger = true) {
  pendingConfirm = fn;
  openSheet(`<h2>${esc(title)}</h2><p class="muted" style="margin:0">${esc(msg)}</p>
    <div class="acts"><button class="btn" data-act="closesheet">Cancel</button>
    <button class="btn ${danger ? 'danger' : 'primary'}" data-act="confirmok">${esc(okLabel)}</button></div>`);
}

/* ---------- payments shown from Studio Console (v1.9.0): helpers ---------- */
const SC_LINE = 'Recorded in Studio Console › Billing';
const scWhen = () => SC.at ? new Date(SC.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '';
function balText(bk) { return bk.balance === null ? (bk.scope === 'group' ? 'after a quote is approved' : 'after an option is chosen') : rs(bk.balance); }
/* D2: the "From Studio Console" line, or the warning when the file is missing. Screens only, never the PDF. */
function scNote() {
  return store.meta.scFile
    ? `<div class="muted sc-note">From Studio Console · updated ${esc(scWhen() || '—')}</div>`
    : `<div class="warnbox sc-note">Studio Console payments not found on this ${dev()} yet. Sync, or check the file is shared with this account.</div>`;
}
/* One row per instalment: date, amount, then reference · note (and quote / bill in a group). */
function instRows(bk) {
  if (!bk.items.length) return '<div class="muted">No payments received yet.</div>';
  return `<div class="rlist">${bk.items.map(i => {
    const sub = [i.quoteNo, i.bill, i.ref, i.note].filter(Boolean).map(esc).join(' · ');
    return `<div class="totrow"><span>${fmtDate(i.date) || '—'}${sub ? `<br><small class="muted">${sub}</small>` : ''}</span><span class="money">${rs(i.amount)}</span></div>`;
  }).join('')}</div>`;
}
function payFigures(bk) {
  const g = bk.scope === 'group';
  return `${g && bk.total !== null ? `<div class="totrow"><span class="muted">Project total (approved quotes)</span><span class="money">${rs(bk.total)}</span></div>` : ''}
    <div class="totrow"><span>Total received</span><b class="money">${rs(bk.received)}</b></div>
    <div class="totrow"><span>Balance due</span><b class="money">${balText(bk)}</b></div>
    ${bk.advance > 0 ? `<div class="totrow"><span class="muted">Advance received</span><span class="money">${rs(bk.advance)}</span></div>` : ''}`;
}
/* Instalment sheet (tap Received): read only */
ACT.recv = el => {
  const p = store.projects.find(x => x.id === el.dataset.id); if (!p) return;
  const bk = payBook(store, p);
  openSheet(`<h2>${bk.scope === 'group' ? 'Project ' + esc(bk.name) : esc(quoteNo(store, p) + ' · ' + p.name)}</h2>
    <div class="stack">${instRows(bk)}<hr style="border:0;border-top:1px solid var(--line);width:100%">${payFigures(bk)}
    <div class="muted sc-note">${SC_LINE}</div>${store.meta.scFile ? '' : scNote()}</div>
    <div class="acts"><button class="btn" data-act="closesheet">Close</button></div>`);
};
/* Dashboard sums: one payBook per card, a group counts once. Due only where the scope is committed. */
function dashPay(list) {
  const ids = new Set(list.map(p => p.id)); let due = 0, received = 0;
  for (const it of dashboardItems(store, p => ids.has(p.id))) {
    const bk = payBook(store, it.lead);
    received += bk.received;
    if (it.quotes.some(isCommitted) && bk.balance !== null) due += bk.balance;
  }
  return { due, received };
}

/* ================= VIEWS ================= */
const VIEWS = {};

/* v1.10.0: the start screen is retired; the app opens on Project Quotes. A saved 'start' route lands there. */
VIEWS.start = () => { route = { name: 'home', kind: 'quote' }; ui.kind = 'quote'; return VIEWS.home(); };

/* ---------- v1.10.0: floating bottom bar (places never change), Filter sheet ---------- */
function barHtml() {
  const place = route.name === 'settings' ? 'settings' : ui.kind;
  const it = (id, label, icon, attrs) => `<button class="bar-it ${place === id ? 'on' : ''}" ${attrs} ${place === id ? 'aria-current="page"' : ''}>${icon}<span>${label}</span></button>`;
  return `<nav class="bar" aria-label="Main"><div class="bar-in">
    ${it('quote', 'Quotes', I.doc, 'data-act="kind" data-v="quote"')}
    ${it('supervision', 'Supervision', I.cam, 'data-act="kind" data-v="supervision"')}
    <button class="bar-new" data-act="newq" aria-label="${ui.kind === 'supervision' ? 'New bill' : 'New quote'}"><i>${I.plus}</i><span>${ui.kind === 'supervision' ? 'New bill' : 'New quote'}</span></button>
    ${it('invoice', 'Final bills', I.receipt, 'data-act="kind" data-v="invoice"')}
    ${it('settings', 'Settings', I.gear, 'data-act="go" data-r="settings"')}
  </div></nav>`;
}
const filterCount = () => (ui.status !== 'All' ? 1 : 0) + (ui.sort !== 'updated' ? 1 : 0);
function filterSheet() {
  const chip = (act, v, label, on) => `<button class="chip ${on ? 'on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${on}">${esc(label)}</button>`;
  return `<h2>Filter and sort</h2>
    <div class="stack"><div class="lbl sm">Status</div>
      <div class="row">${['All', ...STATUSES].map(x => chip('setstatus', x, x === 'All' ? 'All status' : x, ui.status === x)).join('')}</div>
      <div class="lbl sm">Sort by</div>
      <div class="row">${Object.entries(SORTS).map(([k, [l]]) => chip('setsort', k, l, ui.sort === k)).join('')}</div></div>
    <div class="acts"><button class="btn primary block" data-act="closesheet">Show ${ui.kind === 'supervision' ? 'bills' : 'quotes'}</button></div>`;
}
ACT.filter = () => openSheet(filterSheet());
ACT.setstatus = el => { ui.status = el.dataset.v; relist(); openSheet(filterSheet()); };
ACT.setsort = el => { ui.sort = el.dataset.v; try { localStorage.setItem('vfxq.sort', el.dataset.v); } catch {} relist(); openSheet(filterSheet()); };
ACT.newq = () => { ui.kind = ui.kind === 'supervision' ? 'supervision' : 'quote'; go({ name: 'new', kind: ui.kind }); };

VIEWS.home = () => {
  if (ui.kind === 'invoice') return VIEWS.invoices();
  const k = ui.kind;
  const live = store.projects.filter(p => !p.deleted && kindOf(p) === k);
  const cats = ['All', ...store.settings.categories];
  const count = c => c === 'All' ? live.length : live.filter(p => p.category === c).length;

  const dp = dashPay(live), pending = dp.due;
  const open = live.filter(p => p.status === (k === 'supervision' ? 'Draft' : 'Sent')).reduce((a, p) => a + projectValue(p), 0);
  const received = dp.received;
  const expiring = k === 'supervision' ? 0 : live.filter(p => ['Draft', 'Sent'].includes(p.status) && daysLeft(p) <= 7).length;

  const body = `
    <section class="band" aria-label="Summary">
      <div><div class="eyebrow">${k === 'supervision' ? 'To collect · bills sent' : 'To collect · approved work'}</div><div class="band-total money">${rs(pending)}</div></div>
      <div class="stats">
        <div class="stat"><b class="money">${rs(open)}</b><span>${k === 'supervision' ? 'Drafts, not sent' : 'Awaiting OK'}</span></div>
        <div class="stat"><b class="money">${rs(received)}</b><span>Received</span></div>
        ${k === 'supervision' ? `<div class="stat"><b>${live.length}</b><span>Bills</span></div>` : `<div class="stat ${expiring ? 'alert' : ''}"><b>${expiring}</b><span>Expire ≤ 7 days</span></div>`}
      </div>
    </section>
    ${k === 'supervision' ? '' : `<div class="chips" role="tablist">${cats.map(c => `<button class="chip ${ui.cat === c ? 'on' : ''}" data-act="cat" data-v="${esc(c)}">${esc(c)}<b>${count(c)}</b></button>`).join('')}</div>`}
    <div class="search">
      <input type="search" id="q" placeholder="Search ${KIND[ui.kind].one}s" value="${esc(ui.q)}" data-act-input="search" aria-label="Search">
      <button class="btn filterbtn" data-act="filter" aria-label="Filter and sort">${I.filter}Filter${filterCount() ? `<b>${filterCount()}</b>` : ''}</button>
    </div>
    <div class="plist" id="plist">${homeList()}</div>`;
  return {
    title: KIND[k].name, sub: 'VishwaaFX', body, bar: true
  };
};

/* Demo copy only (card T27, spec 6.2): invented sample quotes, loaded and reloaded from Settings › About. */
const demoSamples = () => store.projects.filter(p => p.demoSeed && !p.deleted);
function demoTools() {
  if (!isDemo()) return '';
  const n = demoSamples().length;
  return `<div class="stack" style="margin-top:10px"><div class="muted" style="font-size:12.5px">The demo holds invented quotes only. ${n ? n + ' sample quotes and bills are loaded.' : 'No sample quotes are loaded.'}</div>
    ${n ? '<button class="btn sm" data-act="demostart">Start again</button>' : '<button class="btn sm primary" data-act="demoload">Load sample quotes</button>'}</div>`;
}
function homeList() {
  if (ui.kind === 'invoice') return invoiceList();
  const q = ui.q.trim().toLowerCase();
  const match = p => kindOf(p) === ui.kind && (ui.kind === 'supervision' || ui.cat === 'All' || p.category === ui.cat)
    && (ui.status === 'All' || p.status === ui.status)
    && (!q || (p.name + ' ' + p.client + ' ' + quoteNo(store, p) + ' ' + (p.groupId ? groupName(store, p.groupId) : '')).toLowerCase().includes(q));
  const list = dashboardItems(store, match, ui.sort);
  let html = '', run = [];
  const flush = () => { if (run.length) html += rowsCard(run); run = []; };
  list.forEach(it => { if (it.group) { flush(); html += gcard(it); } else run.push(quoteRow(it.lead)); });
  flush();
  return list.length ? html : `<div class="card empty"><b>${ui.q || ui.status !== 'All' ? `No matching ${KIND[ui.kind].one}s` : `No ${KIND[ui.kind].one}s here yet`}</b>${ui.q || ui.status !== 'All' ? 'Try another search or status.' : `Tap “${KIND[ui.kind].New}” to start one.`}${isDemo() && ui.status === 'All' && !ui.q && !demoSamples().length ? '<div style="margin-top:10px"><button class="btn sm primary" data-act="demoload">Load sample quotes</button></div>' : ''}</div>`;
}
/* ---------- project page (v1.6.0): every quote of a group, bills collapsed, one project PDF ---------- */
ACT.opengroup = el => go({ name: 'group', id: el.dataset.v, kind: ui.kind });
VIEWS.group = () => {
  const gid = route.id; const qs = groupMembers(store, gid).sort((a, b) => String(a.fy).localeCompare(String(b.fy)) || a.seq - b.seq || a.rev - b.rev);
  if (qs.length < 2) { route = { name: 'home', kind: ui.kind }; return VIEWS.home(); }
  const name = groupName(store, gid);
  const total = qs.reduce((a, p) => a + projectValue(p), 0), bk = payBook(store, qs[0]);
  const bill = (p, sec, i) => `<details class="bill"><summary><span class="nm">${esc(secTitle(p, i))}</span><b class="money">${rs(secNet(sec))}</b></summary>
      <table class="vt"><thead><tr><th>Description</th><th class="r">Sec × Rate</th><th class="r">Amount</th></tr></thead><tbody>
      ${sec.lines.map(l => `<tr><td>${esc(l.desc || '—')}</td><td class="r">${l.type === 'lump' ? '' : `${secText(l.sec)} × ${inr(num(l.rate))}`}</td><td class="r">${rs(lineAmount(l))}</td></tr>`).join('')}</tbody></table>
      ${secDiscount(sec) ? `<div class="totrow"><span class="muted">Discount</span><span class="money">− ${rs(secDiscount(sec))}</span></div>` : ''}
      ${secDuration(sec) ? `<div class="totrow"><span class="muted">Screen time</span><span>${secDuration(sec)} sec · ${mmss(secDuration(sec))}</span></div>` : ''}</details>`;
  const cards = qs.map(p => {
    const secs = p.mode === 'tiers' ? p.sections.filter(x => !p.selectedTier || x.id === p.selectedTier) : p.sections;
    return `<section class="card qcard"><button class="qrow" data-act="open" data-id="${p.id}">
        <span class="nm">${esc(p.name)}</span><b class="money">${rs(projectValue(p))}</b>
        <span class="sub"><span class="qno">${esc(quoteNo(store, p))}</span>${statusPill(p.status)}<span class="muted">${fmtDate(p.date)}</span><span class="open">Open ›</span></span></button>
      <div class="bills">${secs.map(sec => bill(p, sec, p.sections.indexOf(sec))).join('')}</div></section>`;
  }).join('');
  const body = `<section class="band"><div><div class="eyebrow">Project total · excl. GST</div><div class="band-total money">${rs(total)}</div></div>
      <div class="stats"><button class="stat recvbtn" data-act="recv" data-id="${qs[0].id}"><b class="money">${rs(bk.received)}</b><span>Received ›</span></button><div class="stat ${bk.balance > 0 ? 'alert' : ''}"><b class="money">${balText(bk)}</b><span>Due · approved</span></div><div class="stat"><b>${qs.length}</b><span>Quotes</span></div></div></section>
    ${bk.advance > 0 ? `<div class="muted" style="font-size:12.5px">Advance received ${rs(bk.advance)}</div>` : ''}
    <div class="row"><button class="btn primary" data-act="projpdf">${I.pdf}Project PDF</button><button class="btn" data-act="expandall" id="expandall">Expand all</button></div>
    ${cards}`;
  return { title: name, sub: `Project · ${qs.length} quotes`, back: true, body };
};
ACT.expandall = el => {
  const all = [...document.querySelectorAll('details.bill')]; const open = !all.every(d => d.open);
  all.forEach(d => { d.open = open; }); el.textContent = open ? 'Collapse all' : 'Expand all';
};
ACT.projpdf = async () => {
  const gid = route.id; const qs = groupMembers(store, gid).sort((a, b) => String(a.fy).localeCompare(String(b.fy)) || a.seq - b.seq || a.rev - b.rev);
  const name = groupName(store, gid);
  const v = document.createElement('div'); v.className = 'viewer'; v.id = 'viewer';
  v.innerHTML = `<header><button class="iconbtn" data-act="closeviewer" aria-label="Close">${I.x}</button>
      <div style="flex:1;min-width:0"><b>Project statement</b><div class="muted" style="font-size:12px">${esc(name)} · ${qs.length} quotes</div></div>
      <button class="chip on" id="allpages" data-act="allpages">All pages</button></header>
    <div class="pages"><div class="muted" style="color:#cfd8d4;padding:40px">Building PDF…</div></div>
    <footer><div class="pagesel" id="pagesel">Exporting all pages</div>
      <button class="btn primary" data-act="sharepdf">Share / Download</button>
      <button class="btn" data-act="drivepdf" ${Drive.isConnected() ? '' : 'disabled'}>Save to Drive</button></footer>`;
  document.body.appendChild(v);
  try {
    const build = opts => QuotePDF.buildProject(store, qs, name, opts);
    const bytes = await build();
    lastPdf = { p: qs[0], bytes, build, name: QuotePDF.projectFileName(name), folder: QuotePDF.projectFolderName(name), n: 0, current: false };
    lastPdf.n = await renderPages(bytes, v.querySelector('.pages'));
    updatePageSel();
  } catch (err) { console.error(err); v.querySelector('.pages').innerHTML = `<div class="warnbox">The PDF could not be built: ${esc(err.message)}</div>`; }
};

/* A project group: one card, every quote in it as a row, combined total / received / due (v1.5.0) */
function gcard(it) {
  const qs = it.quotes;
  const total = qs.reduce((a, p) => a + projectValue(p), 0);
  const bk = payBook(store, it.lead), cv = bk.total || 0, rec = bk.received;
  const rows = qs.map(p => `<button class="grow-q" data-act="open" data-id="${p.id}">
      <span class="nm">${esc(p.name)}</span><span class="money">${rs(projectValue(p))}</span>
      <span class="sub"><span class="qno">${esc(quoteNo(store, p))}</span>${statusPill(p.status)}</span></button>`).join('');
  return `<div class="pcard gcard">
    <button class="ghead" data-act="opengroup" data-v="${it.group}">
      <span class="top"><span class="eyebrow">Project · ${qs.length} quotes</span><span class="open">Open ›</span></span>
      <h3>${esc(it.name)}</h3><span class="client">${esc(qs[0].client || '—')}</span></button>
    <div class="glist">${rows}</div>
    <div class="foot"><div class="val money"><small>Project total</small>${rs(total)}</div>
      ${cv ? `<div style="min-width:120px"><div class="meter"><i style="width:${Math.min(100, rec / cv * 100)}%"></i></div><div class="paysum">${rs(rec)} in · ${bk.advance > 0 ? `advance <b>${rs(bk.advance)}</b>` : `<b>${rs(bk.balance)}</b> due`}</div></div>` : '<div class="paysum">Nothing approved yet</div>'}</div>
  </div>`;
}
function statusPill(s) { return `<span class="pill ${s.replace(' ', '-')}">${esc(s)}</span>`; }
function expiryPill(p) {
  if (!['Draft', 'Sent'].includes(p.status) || kindOf(p) === 'supervision') return '';
  const d = daysLeft(p);
  if (d < 0) return `<span class="pill expired">Expired</span>`;
  if (d <= 7) return `<span class="pill soon">${d === 0 ? 'Expires today' : `Expires in ${d}d`}</span>`;
  return '';
}
/* One row per single quote or bill (v1.12.0). On line 2 the number and the amount due are never cut; the client name is. */
const rowsCard = rows => `<div class="rows">${rows.join('')}</div>`;
const listRow = ({ act, id, name, amount, fix, client, pills }) => `<button class="rowq" data-act="${act}" data-id="${id}">
    <b class="nm">${esc(name)}</b><span class="amt money">${rs(amount)}</span>
    <small><span class="fix">${fix}</span><span class="cl"> · ${esc(client || '—')}</span></small><span class="pills">${pills}</span></button>`;
function quoteRow(p) {
  const bk = isCommitted(p) ? payBook(store, p) : null;
  const due = bk && bk.balance > 0 && !(bk.advance > 0) ? ` · <span class="due">${rs(bk.balance)} due</span>` : '';
  return listRow({ act: 'open', id: p.id, name: p.name, amount: projectValue(p), client: p.client,
    fix: esc(quoteNo(store, p)) + due, pills: expiryPill(p) + statusPill(p.status) });
}

VIEWS.new = () => {
  const s = store.settings; const d = route.draft || (route.draft = { name: '', client: '', category: ui.cat !== 'All' ? ui.cat : s.categories[0], date: todayStr(), from: '' });
  const k = ui.kind; const tpls = s.templates.filter(t => (t.kind || 'quote') === k);
  if (!tpls.some(t => t.id === d.templateId)) d.templateId = (k === 'quote' && tpls.find(t => t.id === s.categoryTemplate[d.category])?.id) || tpls[0]?.id;
  const fy = fyOf(d.date);
  const preview = `${k === 'supervision' ? s.supPrefix : s.numberPrefix}/${fy}/${pad3(nextSeq(store, fy, k))}`;
  const others = store.projects.filter(p => !p.deleted && kindOf(p) === k).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  return {
    title: KIND[k].New, sub: preview, back: true,
    body: `<section class="card stack" data-form>
      <label class="f">Project name<input type="text" id="n_name" data-draft="name" value="${esc(d.name)}" placeholder="e.g. Orion"></label>
      ${k === 'quote' ? `<label class="f">Category<select id="n_cat" data-draft="category">${s.categories.map(c => `<option ${c === d.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>` : ''}
      <label class="f">Production / client<input type="text" id="n_client" data-draft="client" value="${esc(d.client)}" placeholder="e.g. Paper Moon Pictures"></label>
      <div class="grid2">
        <label class="f">${k === 'supervision' ? 'Bill' : 'Quote'} date<input type="date" id="n_date" data-draft="date" value="${d.date}"></label>
        <label class="f">${k === 'supervision' ? 'Bill' : 'Quote'} number<input type="text" id="n_no" value="${preview}" disabled></label>
      </div>
      ${tpls.length > 1 ? `<label class="f">Template<select id="n_tpl" data-draft="templateId">${tpls.map(t => `<option value="${t.id}" ${t.id === d.templateId ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
      <div class="infobox">${esc(tplSummary(s.templates.find(t => t.id === d.templateId)))}</div>` : ''}
      <label class="f">Or copy everything from an earlier ${KIND[k].one} (optional)
        <select id="n_from" data-draft="from"><option value="">— Start fresh —</option>${others.map(p => `<option value="${p.id}" ${d.from === p.id ? 'selected' : ''}>${esc(quoteNo(store, p) + ' · ' + p.name)}</option>`).join('')}</select></label>
      <button class="btn primary block" data-act="create">Create ${KIND[k].one}</button>
    </section>`
  };
};
function tplSummary(t) {
  if (!t) return '';
  const names = t.blockIds.map(id => store.settings.blocks.find(b => b.id === id)?.title).filter(Boolean);
  if ((t.kind || 'quote') === 'supervision') return `Dated entries for shoot days and expenses. Includes: ${names.join(' · ') || 'no notes'}.`;
  return `${t.mode === 'tiers' ? 'Quality options side by side' : 'Initial bill + additional bills A, B, C…'}${t.singlePage ? ', single page PDF' : ', summary page + breakdown page'}. Includes: ${names.join(' · ') || 'no notes'}.`;
}
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.draft && route.name === 'new') { route.draft[el.dataset.draft] = el.value; }
  if (el.dataset.actInput === 'search') { ui.q = el.value; const box = document.getElementById('plist'); if (box) { box.innerHTML = homeList(); prepKeys(box); } }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.draft && route.name === 'new') {
    route.draft[el.dataset.draft] = el.value;
    if (el.dataset.draft === 'category') route.draft.templateId = store.settings.categoryTemplate[el.value] || route.draft.templateId;
    redrawNew(el);
  }
});
/* A redraw while the cursor is moving on loses it (card T25, D2): typed boxes redraw nothing, the date only its number. */
function redrawNew(el) {
  if (el.type === 'text') return;
  if (el.type === 'date') {
    const s = store.settings, k = ui.kind, fy = fyOf(el.value);
    const no = `${k === 'supervision' ? s.supPrefix : s.numberPrefix}/${fy}/${pad3(nextSeq(store, fy, k))}`;
    document.getElementById('n_no').value = no;
    document.querySelector('.topbar .ttl small').textContent = no;
    return;
  }
  const had = document.activeElement === el;
  render();
  if (had) document.getElementById(el.id)?.focus({ preventScroll: true });
}

/* ---------- project ---------- */
VIEWS.project = () => {
  const p = curP(); if (!p) { route = { name: 'home' }; return VIEWS.home(); }
  const s = store.settings;
  const sup = kindOf(p) === 'supervision';
  const tabs = [['quote', sup ? 'Bill' : 'Quote'], ['pay', sup ? 'Payment' : 'Payments'], ['terms', sup ? 'Notes' : 'Terms'], ['pdf', 'PDF']];
  if (!sup) tabs.push(['versions', 'Versions']);
  if (ui.tab === 'versions' && sup) ui.tab = 'quote';
  const head = `<section class="card qhead">
    <select id="p_status" data-bind="p:status" data-re aria-label="Status" class="statussel">${STATUSES.map(x => `<option ${x === p.status ? 'selected' : ''}>${x}</option>`).join('')}</select>
    <details class="qdet" ${ui.qdet ? 'open' : ''}><summary><span class="sumtxt"><span data-calc="psum1"></span><span class="muted" data-calc="psum2"></span></span><span class="edit"><span class="o">Edit details</span><span class="c">Close details</span></span></summary>
    <div class="grid2">
      <label class="f" style="grid-column:1/-1">Project name<input type="text" id="p_name" data-bind="p:name" value="${esc(p.name)}"></label>
      <label class="f"><select id="p_clabel" data-bind="p:clientLabel" aria-label="Label" class="labelsel"><option ${p.clientLabel === 'Production' ? 'selected' : ''}>Production</option><option ${p.clientLabel === 'Client' ? 'selected' : ''}>Client</option></select>
        <input type="text" id="p_client" data-bind="p:client" value="${esc(p.client)}"></label>
      ${sup ? '' : `<label class="f">Category<select id="p_cat" data-bind="p:category">${s.categories.map(c => `<option ${c === p.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`}
      <label class="f">${sup ? 'Bill' : 'Quote'} date<input type="date" id="p_date" data-bind="p:date" value="${p.date}"></label>
      ${sup ? '' : `<label class="f">Valid for (days)<input type="text" inputmode="numeric" id="p_valid" data-bind="p:validDays" data-int value="${p.validDays}"><small>till <span data-calc="pvalid"></span></small></label>`}
      <label class="f" style="grid-column:1/-1">Studio project ID<input type="text" id="p_studio" data-bind="p:studioId" value="${esc(p.studioId || '')}" placeholder="Optional" autocomplete="off"></label>
    </div>
    </details>
    ${p.groupId && groupMembers(store, p.groupId).length > 1 ? `<div class="f gline">Project “${esc(groupName(store, p.groupId))}” · ${groupMembers(store, p.groupId).length} quotes
        <div class="row" style="gap:6px">${groupMembers(store, p.groupId).sort(SORTS.number[1]).map(x => `<button class="chip ${x.id === p.id ? 'on' : ''}" data-act="open" data-id="${x.id}">${esc(quoteNo(store, x))}</button>`).join('')}<button class="chip" data-act="opengroup" data-v="${p.groupId}">Open project ›</button></div></div>` : ''}
  </section>
  <div class="tabs"><div class="seg">${tabs.map(([k, l]) => `<button class="${ui.tab === k ? 'on' : ''}" data-act="tab" data-v="${k}">${l}</button>`).join('')}</div></div>`;
  const body = head + (TABS[ui.tab] || TABS.quote)(p);
  return {
    title: p.name, sub: quoteNo(store, p), back: true, body,
    right: `<button class="iconbtn" data-act="pmenu" aria-label="More">${I.more}</button>`,
    bottom: `<div class="bottombar"><div class="bottombar-in">
      <div class="tot"><span>${sup ? 'Bill total' : p.mode === 'tiers' ? (p.selectedTier ? 'Chosen option' : 'Highest option') : 'Project total'}${sup ? '' : ' · excl. GST'}</span><b class="money" data-calc="ptotal"></b></div>
      <button class="btn primary" data-act="pdf">${I.pdf}PDF</button></div></div>`
  };
};

const TABS = {};
TABS.quote = p => {
  if (kindOf(p) === 'supervision') return supTab(p) + finalBillsCard(p);
  const tiers = p.mode === 'tiers';
  return `<div class="lbl">${tiers ? 'Quality options' : 'Bills'}</div>
    <div class="row"><div class="seg small grow">
      <button class="${!tiers ? 'on' : ''}" data-act="mode" data-v="batches">Initial + additional bills</button>
      <button class="${tiers ? 'on' : ''}" data-act="mode" data-v="tiers">Quality options</button></div></div>
    ${p.sections.map((sec, i) => secCard(p, sec, i)).join('')}
    <button class="btn block" data-act="addsec">${I.plus}${tiers ? 'Add option' : p.sections.length ? 'Add Additional Bill ' + billLetter(p.sections.length - 1) : 'Add Initial Bill'}</button>
    ${p.sections.length ? totalsCard(p) : ''}${finalBillsCard(p)}`;
};
/* "Totals & payments" summary at the end of the Quote tab (v1.4.0) */
function totalsCard(p) {
  const tiers = p.mode === 'tiers', bk = payBook(store, p);
  const billed = billedMap(store, p);
  const rows = p.sections.map((sec, i) => `<div class="totrow"><span>${esc(secTitle(p, i))}${tiers && p.selectedTier === sec.id ? ' · approved' : ''}${billedTag(store, billed.get(sec.id))}</span><span class="money" data-calc="snet:${sec.id}"></span></div>`).join('');
  return `<div class="lbl">Totals & payments</div>
    <section class="card stack" id="totals">${rows}
      <div class="totrow net"><span>${tiers ? (p.selectedTier ? 'Approved option' : 'Highest option') : 'Project total'} · excl. GST</span><span class="money" data-calc="ptotal"></span></div>
      ${bk.scope === 'group' ? `<div class="muted sc-note">Project ${esc(bk.name)} · all quotes</div>` : ''}
      <button class="totrow recvrow" data-act="recv" data-id="${p.id}"><span class="muted">${bk.scope === 'group' ? 'Project received' : 'Received'} ›</span><span class="money" data-calc="precv"></span></button>
      <div class="totrow"><span class="muted">${bk.scope === 'group' ? 'Project balance due' : 'Balance due'}</span><span class="money" data-calc="ppend"></span></div>
      <div class="totrow"><span class="muted" data-calc="padv"></span></div>
      <div class="muted sc-note">${SC_LINE}</div>
      <button class="btn sm" data-act="tab" data-v="pay" style="justify-self:start">Payments</button></section>`;
}
function supTab(p) {
  const sec = p.sections[0]; const s = store.settings;
  const rows = sec.lines.map((l, j) => `<div class="line">
      <div class="l1"><span class="sl">${j + 1}</span>
        <input type="date" id="dt_${l.id}" data-bind="ln:${sec.id}:${l.id}:date" value="${esc(l.date)}" aria-label="Date">
        <input type="text" inputmode="decimal" id="amt_${l.id}" data-bind="ln:${sec.id}:${l.id}:amount" value="${esc(l.amount)}" placeholder="₹" aria-label="Amount" style="text-align:right;width:104px;flex:none">
        <button class="iconbtn" data-act="delline" data-s="${sec.id}" data-l="${l.id}" aria-label="Remove entry">${I.x}</button></div>
      <div class="l1" style="padding-left:24px"><input type="text" id="d_${l.id}" list="supitems" data-bind="ln:${sec.id}:${l.id}:desc" value="${esc(l.desc)}" placeholder="VFX Supervision, Fuel, Food…" aria-label="Description"></div>
    </div>`).join('');
  const folded = !totOpen(p, sec);
  return `<section class="sec"><div class="sec-h"><span class="idx">ENTRIES</span><span class="grow muted" style="font-size:12.5px;flex:1">Printed in date order</span></div>
    <div class="sec-b">${rows || '<div class="muted" style="padding:12px 0">No entries yet.</div>'}
      <div class="row" style="padding-top:8px">
        <button class="btn sm" data-act="supadd" data-v="day">${I.plus}Supervision day ₹${inr(s.supDayRate)}</button>
        <button class="btn sm" data-act="supadd" data-v="exp">${I.plus}Expense</button></div>
      <div class="sec-foot">${folded ? foldRow(sec) : `
        <div class="grid2"><label class="f">Discount<select id="dt_${sec.id}" data-bind="sec:${sec.id}:discountType" data-re>${[['none', 'No discount'], ['final', 'Final amount'], ['amount', 'Discount ₹'], ['percent', 'Discount %']].map(([v, l]) => `<option value="${v}" ${sec.discountType === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          ${sec.discountType !== 'none' ? `<label class="f">Value<input type="text" inputmode="decimal" id="dv_${sec.id}" data-bind="sec:${sec.id}:discount" value="${esc(sec.discount)}"></label>` : '<div></div>'}</div>
        <div class="totrow net"><span>Bill total</span><span class="money" data-calc="snet:${sec.id}"></span></div>`}
      </div></div></section>
    <datalist id="supitems">${s.supItems.map(x => `<option value="${esc(x)}">`).join('')}</datalist>`;
}
/* The totals of an open bill are one line until tapped; a discount with no value yet or typed screen time keeps them open. */
const totOpen = (p, sec) => openState(p).tot.has(sec.id) || sec.durMode === 'manual' || (sec.discountType !== 'none' && !String(sec.discount ?? '').trim());
const foldRow = sec => `<button class="fold" data-act="opentot" data-s="${sec.id}" aria-expanded="false"><span data-calc="sfold:${sec.id}"></span><b class="money" data-calc="snet:${sec.id}"></b><span class="chev">›</span></button>`;
function secCard(p, sec, i) {
  const tiers = p.mode === 'tiers';
  if (!openState(p).open.has(sec.id)) return `<section class="sec closed">
    <button class="sec-h" data-act="openbill" data-s="${sec.id}" aria-expanded="false"><span class="idx">${i + 1}</span>
      <span class="nm">${esc(secTitle(p, i))}</span>${tiers && p.selectedTier === sec.id ? '<span class="tag added">Approved</span>' : ''}
      <b class="money" data-calc="snet:${sec.id}"></b><span class="chev">›</span></button></section>`;
  const lines = sec.lines.map((l, j) => lineRow(p, sec, l, j)).join('');
  const dsel = [['none', 'No discount'], ['final', 'Final amount after discount'], ['amount', 'Discount amount ₹'], ['percent', 'Discount %']];
  return `<section class="sec">
    <div class="sec-h"><span class="idx">${i + 1}</span>
      <input type="text" id="sn_${sec.id}" data-bind="sec:${sec.id}:name" value="${esc(sec.name)}" placeholder="${esc(secLabel(p, i))}" aria-label="${tiers ? 'Option name' : 'Bill heading (printed on the PDF)'}" title="Bill heading: printed exactly like this on the PDF">
      <button class="iconbtn" data-act="secmenu" data-s="${sec.id}" aria-label="Section options">${I.more}</button></div>
    ${tiers ? `<label class="chosen"><input type="radio" name="tier" data-act="tier" data-s="${sec.id}" ${p.selectedTier === sec.id ? 'checked' : ''}> Client approved this option</label>` : ''}
    <div class="sec-b">
      ${lines}
      <button class="btn ghost" data-act="addline" data-s="${sec.id}" style="justify-self:start">${I.plus}Add line</button>
      <div class="sec-foot">
        <div class="warnbox" data-show="durwarn:${sec.id}">Every line has the same seconds. If these are departments on the same shots, choose “Same shots – longest line” so the PDF does not show inflated screen time.</div>${!totOpen(p, sec) ? foldRow(sec) : `
        <div class="lbl sm">Totals & discount</div>
        <div class="grid2 one">
          <label class="f">Screen time on PDF<select id="dm_${sec.id}" data-bind="sec:${sec.id}:durMode" data-re>
            <option value="sum" ${sec.durMode === 'sum' ? 'selected' : ''}>Add up all lines</option>
            <option value="max" ${sec.durMode === 'max' ? 'selected' : ''}>Same shots – longest line</option>
            <option value="manual" ${sec.durMode === 'manual' ? 'selected' : ''}>Type it in</option></select></label>
          ${sec.durMode === 'manual' ? `<label class="f">Screen time (sec)<input type="text" inputmode="numeric" id="dmv_${sec.id}" data-bind="sec:${sec.id}:durManual" value="${esc(sec.durManual)}"></label>` : `<div class="f dur"><span>Duration</span><b data-calc="sdur:${sec.id}"></b></div>`}
        </div>
        <div class="grid2 one">
          <label class="f">Discount<select id="dt_${sec.id}" data-bind="sec:${sec.id}:discountType" data-re>${dsel.map(([v, l]) => `<option value="${v}" ${sec.discountType === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          ${sec.discountType !== 'none' ? `<label class="f">${sec.discountType === 'final' ? 'Amount after discount ₹' : sec.discountType === 'percent' ? 'Percent' : 'Discount ₹'}<input type="text" inputmode="decimal" id="dv_${sec.id}" data-bind="sec:${sec.id}:discount" value="${esc(sec.discount)}"></label>` : ''}
        </div>
        <div>
          <div class="totrow"><span class="muted">Total</span><span class="money" data-calc="sgross:${sec.id}"></span></div>
          <div class="totrow" data-show="disc:${sec.id}"><span class="muted">Discount</span><span class="money" data-calc="sdisc:${sec.id}"></span></div>
          <div class="totrow net"><span>${tiers ? 'Option total' : 'Bill total'}</span><span class="money" data-calc="snet:${sec.id}"></span></div>
        </div>
        <label class="f">Note under the heading on the breakdown page (optional)<input type="text" id="ss_${sec.id}" data-bind="sec:${sec.id}:subtitle" value="${esc(sec.subtitle)}" placeholder="e.g. Estimated delivery 10 Dec"></label>`}
      </div>
    </div></section>`;
}

/* v1.12.0 r26, breakdown lines: a line is one row until tapped, and one line at most is open on the page. */
function lineRow(p, sec, l, j) {
  const lump = l.type === 'lump', ids = `data-s="${sec.id}" data-l="${l.id}"`;
  if (openState(p).line !== l.id) return `<button class="line lrow" data-act="openline" ${ids} aria-expanded="false">
      <span class="sl">${j + 1}</span><span class="lt"><b>${esc(l.desc.trim() || 'No description')}</b><small>${lump ? 'Fixed amount' : `${esc(String(l.sec).trim() || '0')} sec × ₹${inr(num(l.rate))}`}</small></span>
      <span class="amt money" data-calc="lamt:${sec.id}:${l.id}"></span></button>`;
  const box = (key, id, label, extra) => `<label class="f">${label}<input type="text" id="${id}_${l.id}" data-bind="ln:${sec.id}:${l.id}:${key}" value="${esc(l[key])}" enterkeyhint="next" autocomplete="off" ${extra}></label>`;
  const kind = (v, t) => `<button class="${l.type === v || (v === 'rate' && !lump) ? 'on' : ''}" data-act="ltype" data-v="${v}" data-keep ${ids} aria-pressed="${(v === 'lump') === lump}">${t}</button>`;
  return `<div class="line led" data-s="${sec.id}" data-l="${l.id}">
      <div class="ledtop"><span>Line ${j + 1}</span><span class="amt money" data-calc="lamt:${sec.id}:${l.id}"></span></div>
      ${box('desc', 'd', 'Description', 'placeholder="Pick below or type"')}
      <div class="sug" id="sug" data-keep hidden></div>
      ${lump ? box('amount', 'amt', 'Amount ₹', 'inputmode="decimal"') : `<div class="grid2">${box('sec', 'sec', 'Seconds', 'inputmode="decimal"')}${box('rate', 'rate', '₹ per second', 'inputmode="decimal"')}</div>`}
      <button class="hint" data-act="usehint" data-keep ${ids} data-calc="hint:${sec.id}:${l.id}"></button>
      <div class="seg" role="group" aria-label="Line type">${kind('rate', 'Per second')}${kind('lump', 'Fixed ₹')}</div>
      <div class="ledft"><button class="btn danger" data-act="delline" ${ids}>Delete</button><button class="btn" data-act="lineclose">Done</button></div>
    </div>`;
}
/* A line with nothing typed in it is removed when it is closed (Dickson, 22 Dec 2026). */
const blankLine = l => ![l.desc, l.sec, l.rate, l.amount].some(v => String(v ?? '').trim());
function closeLine() {
  const id = ui.page?.line; if (!id) return;
  const el = document.activeElement; if (el?.closest?.('.led')) el.blur(); // fires "change", so a last-used rate is still filled in
  ui.page.line = null;
  const p = store.projects.find(x => x.id === ui.page.id); if (!p || readOnly()) return;
  p.sections.forEach(sec => { if (sec.lines.some(l => l.id === id && blankLine(l))) { sec.lines = sec.lines.filter(l => l.id !== id); touchP(p); } });
}
/* Focus is moved inside the tap or key press that asked for it, so the phone's keyboard stays up. */
function putCursor(id) {
  const el = document.getElementById(id); if (!el) return;
  el.focus({ preventScroll: true }); el.select();
  if (MOUSE.matches) el.scrollIntoView({ block: 'nearest' }); else reveal(); // on touch, see "typing" below
  nextLabel();
}
const lineField = l => (l.type === 'lump' ? 'amt_' : 'sec_') + l.id;
function showLine(p, sec, l, field) {
  Object.assign(openState(p), { line: l.id, at: field.split('_')[0] }); descTab = 'Recent';
  render(); putCursor(field);
}
/* The boxes of a line, in Next order, by the first part of their ids. */
const boxesOf = l => l.type === 'lump' ? ['d', 'amt'] : ['d', 'sec', 'rate'];
const BOX_NAME = { d: 'Description', sec: 'Seconds', rate: 'Rate', amt: 'Amount' };
function openLine() {
  const led = document.querySelector('.line.led[data-l]'), sec = led && secOf(curP(), led.dataset.s);
  const i = sec ? sec.lines.findIndex(x => x.id === led.dataset.l) : -1;
  if (i < 0) return null;
  const l = sec.lines[i], order = boxesOf(l);
  return { led, sec, l, order, i: Math.max(0, order.indexOf(ui.page.at)), last: i === sec.lines.length - 1 };
}
/* Where Back and Next go from the box with the cursor, in words. */
function lineNav() {
  const o = openLine(); if (!o) return null;
  const n = o.sec.lines.indexOf(o.l);
  return { title: `Line ${n + 1} · ${BOX_NAME[o.order[o.i]]}`, first: !o.i && !n,
    from: o.i ? BOX_NAME[o.order[o.i - 1]] : n ? `Line ${n}` : 'First box',
    to: o.i < o.order.length - 1 ? BOX_NAME[o.order[o.i + 1]] : o.last ? 'New line' : `Line ${n + 2}` };
}
/* The same words on the pad and under the suggestions. */
function nextLabel() {
  padLabels();
  const w = document.querySelector('.line.led') && lineNav(); if (!w) return;
  // under the suggestions with a mouse, on the bar above the keyboard on touch
  for (const nav of document.querySelectorAll('.line.led .sugnav, #tb')) {
    const put = (act, html) => { const b = nav.querySelector(`[data-act=${act}]`); if (b.innerHTML !== html) b.innerHTML = html; };
    put('prevbox', `<span>‹ Back</span><small>${esc(w.from)}</small>`);
    put('nextbox', `<span>Next ›</span><small>${esc(w.to)}</small>`);
    nav.querySelector('[data-act=prevbox]').setAttribute('aria-disabled', w.first);
  }
  drawSaid();
}
/* One box on, then on to the next line. The button and the keyboard's own Next both come here. */
function nextBox() {
  const o = openLine(); if (!o) return;
  if (o.i < o.order.length - 1) return putCursor(o.order[o.i + 1] + '_' + o.l.id);
  nextLine(o.sec.id, o.l.id);
}
/* One box back; from a line's first box, the last box of the line before (an empty new line is then removed). */
function prevBox() {
  const o = openLine(); if (!o) return;
  if (o.i > 0) return putCursor(o.order[o.i - 1] + '_' + o.l.id);
  const m = o.sec.lines[o.sec.lines.indexOf(o.l) - 1]; if (!m) return;
  const el = document.activeElement; if (el?.closest?.('.led')) el.blur();
  closeLine();
  showLine(curP(), o.sec, m, boxesOf(m).at(-1) + '_' + m.id);
}
/* The line after this one, or a new one after the last. */
function nextLine(sid, lid) {
  const p = curP(); const sec = secOf(p, sid); const i = sec.lines.findIndex(l => l.id === lid); if (i < 0) return;
  let l = sec.lines[i + 1];
  if (!l && blankLine(sec.lines[i])) return putCursor('d_' + lid); // the new line is still empty: stay on it
  const el = document.activeElement; if (el?.closest?.('.led')) el.blur();
  closeLine();
  if (!l) { l = newLine(); freshLines.add(l.id); sec.lines.push(l); touchP(p); }
  showLine(p, sec, l, 'd_' + l.id);
}
ACT.openline = el => {
  closeLine();
  const p = curP(); const sec = secOf(p, el.dataset.s); const l = sec?.lines.find(x => x.id === el.dataset.l);
  if (!l) return render(); // gone meanwhile (deleted on another phone)
  showLine(p, sec, l, lineField(l));
};
ACT.lineclose = () => {
  const led = document.querySelector('.line.led[data-l]'), lid = led?.dataset.l, sid = led?.dataset.s;
  closeLine(); render();
  // with the keyboard, the cursor goes to the line just closed (or to Add line, if it was empty)
  if (byKey && MOUSE.matches && !focusMark(`.lrow[data-l="${lid}"]`)) focusMark(`[data-act=addline][data-s="${sid}"]`);
};
ACT.nextbox = () => nextBox();
ACT.prevbox = () => prevBox();
ACT.undo = () => histStep(-1);
ACT.redo = () => histStep(1);
ACT.keys = () => openKeys();
ACT.tbdone = () => { padShut(); if (typingBox(document.activeElement)) document.activeElement.blur(); };
/* The keyboard's Next: Description, Seconds (or Amount), ₹ per second, then the next line. Shift+Enter goes back. */
document.addEventListener('keydown', e => {
  const el = e.target; if (e.key !== 'Enter' || e.isComposing || !el.matches?.('.led input')) return;
  e.preventDefault(); ui.page.at = el.id.split('_')[0]; if (e.shiftKey) prevBox(); else nextBox();
});
/* tapping Next, the type switch, the rate hint or a suggestion must not take the cursor (and the keyboard) away first */
document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-keep]')) e.preventDefault(); });

/* ---------- typing: the box is never under the keyboard (v1.12.1, every text box) ----------
   With our pad up (number boxes), the keyboard starts at the pad's top. Otherwise: an iPhone's keyboard does not shrink the page, so only visualViewport tells where it starts. When it reports
   none on a touch device, the keyboard is taken to start at 55% of the height. A computer (mouse) is left alone. */
const KB_BAR = 44; // room for the iPhone's ^ v bar
const typingBox = el => !!el?.matches?.('input:not([type]), input[type=text], input[type=tel], input[type=email], input[type=number], input[type=search], textarea') && !!el.closest('#app, .overlay');
const padTop = () => { const p = document.getElementById('pad'); return p && !p.hidden ? p.getBoundingClientRect().top : 0; };
function keyboardEdge() {
  const vv = window.visualViewport;
  const seen = vv && vv.height * (vv.scale || 1) < innerHeight - 120;
  return seen ? vv.offsetTop + vv.height : innerHeight - kbHeight();
}
const keyboardTop = () => barTop() ? barTop() - 8 : padTop() ? padTop() - 8 : keyboardEdge() - KB_BAR;
/* Where the box may start: under the sticky bars, or at the top of the sheet or list that scrolls it. */
function headLine(scroller, pan = window.visualViewport?.offsetTop || 0) {
  let y = 0;
  if (scroller) y = scroller.getBoundingClientRect().top;
  else for (const e of document.querySelectorAll('.topbar, main .tabs')) {
    const cs = getComputedStyle(e); if (cs.position === 'sticky') y = Math.max(y, (parseFloat(cs.top) || 0) + e.offsetHeight);
  }
  return Math.max(y, pan) + 8;
}
/* Typing never moves the page (v1.12.2). The page is placed on entering a box, and again only when the keyboard or the screen changes size or
   our pad changes. Never from typing, and never because the iPhone only panned the visible area (offsetTop), which our own scroll would undo.
   It settles first (v1.12.3): the iPhone pans while its keyboard opens and eases the pan back after our scroll, so for about 0.9 s after entering
   a box or a change of size the page is placed again until it is right. The first letter ends that. Each scroll eases the pan by as much as it
   moves, so chasing offsetTop only walks the line down: once the pan has been seen to ease, the later runs place the page as if it were gone. */
let placedEl = null, placedFor = '', sugRoom = 0; // sugRoom: the height the suggestions may take, fixed until the page is placed again
let typed = false, settleTimers = []; // typed: something was typed in the box in use
let panWas = 0, eases = false; // the pan when we last scrolled; whether it has since gone down, for the box in use
const settleEnd = () => { settleTimers.forEach(clearTimeout); settleTimers = []; };
function settle() { settleEnd(); settleTimers = [80, 200, 350, 600, 900].map(ms => setTimeout(() => reveal('settle'), ms)); }
const roomNow = () => [innerWidth, innerHeight, Math.round(window.visualViewport?.height || 0), Math.round(padTop())].join(' ');
function reveal(why) { // 'enter', 'settle', or nothing: the size may have changed
  const el = document.activeElement; if (MOUSE.matches || !typingBox(el)) return;
  if ((window.visualViewport?.scale || 1) > 1.01) return; // zoomed in by hand: leave the page where it was put
  if (!why && el === placedEl && roomNow() === placedFor) return;
  if (why !== 'settle' && !typed) settle();
  placedEl = el; placedFor = roomNow();
  const scroller = el.closest('.sheet, .pane'), led = el.closest('.line.led');
  const pan = window.visualViewport?.offsetTop || 0;
  if (panWas - pan > 1) eases = true;
  // the pan is left out only while settling, and only if it cannot leave the box above what is seen
  const gone = why === 'settle' && eases && pan <= el.getBoundingClientRect().top - 8;
  const head = headLine(scroller, gone ? 0 : pan), room = keyboardTop() - (gone && !padTop() ? pan : 0);
  if (el.tagName === 'TEXTAREA') el.style.maxHeight = el.style.minHeight = Math.max(60, Math.min(el.offsetHeight, room - head)) + 'px';
  const list = el.id.startsWith('d_') && led?.querySelector('#sug:not([hidden]) .suglist');
  if (typed) { // once typing has begun a new size moves the page only if the box is covered; otherwise only the list takes the new room
    const b = el.getBoundingClientRect();
    if (b.top >= head - 8.5 && b.bottom <= room + .5) { if (list) { sugRoom = room - list.parentNode.getBoundingClientRect().top; fitSuggest(); } return; }
  }
  list && list.parentNode.classList.remove('short');
  if (list) list.style.maxHeight = '44px'; // measured with one row: the box, a row, Back and Next must all fit
  const r = el.getBoundingClientRect(), label = (el.closest('label') || el).getBoundingClientRect();
  // an open line goes just under the bars; any other box moves only when it is covered
  let d = 0;
  if (led) d = led.getBoundingClientRect().top - head;
  else if (label.top < head - 1 || r.bottom > room) d = label.top - head;
  if (r.bottom - d > room) d = r.bottom - room; // the box itself comes first
  if (r.top - d < head) d = r.top - head;
  if (list) { // short phones: the line's title may slide under the bar so Back and Next stay above the keyboard
    const tabs = list.parentNode.querySelector('.sugtabs') ? 0 : 52; // they come back when the box is emptied
    const foot = list.parentNode.getBoundingClientRect().bottom + tabs, hard = keyboardEdge() - 4;
    if (foot - d > room) d = Math.max(d, Math.min(foot - room, label.top - head));
    if (foot - d > hard) d = Math.max(d, Math.min(foot - hard, r.top - head));
  }
  if (Math.abs(d) >= 1) { panWas = pan; (scroller || window).scrollBy({ top: d, behavior: 'instant' }); }
  if (list) sugRoom = room - list.parentNode.getBoundingClientRect().top; // the room it was placed with, not a pan our own scroll caused
  fitSuggest();
}
let typingTimer;
function typingEnd() {
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => {
    const a = document.activeElement;
    document.querySelectorAll('textarea[style]').forEach(t => { if (t !== a) t.style.maxHeight = t.style.minHeight = ''; });
    if (typingBox(a) || a?.closest?.('.sug')) return;
    document.body.classList.remove('typing'); drawSuggest();
  }, 200); // a tap on a button below is over before the page moves back
}
document.addEventListener('focusin', e => {
  const el = e.target; if (!typingBox(el)) return;
  clearTimeout(typingTimer);
  if (!MOUSE.matches) document.body.classList.add('typing'); // room at the page end, so the last box can move up
  if (el.closest('.line.led') && ui.page) { ui.page.at = el.id.split('_')[0]; descTyped = false; sugShut = false; nextLabel(); }
  typed = false; eases = false; panWas = 0; sugRoom = 0; drawSuggest(); reveal('enter');
});
document.addEventListener('focusout', typingEnd);
window.visualViewport?.addEventListener('resize', () => reveal());
document.addEventListener('input', e => { if (typingBox(e.target)) { typed = true; settleEnd(); } });

/* ---------- descriptions (v1.12.1): grouped, narrowing while typing, own words saved ---------- */
let descTab = 'Recent', descTyped = false, sugShut = false;
/* Esc: the suggestions close first, and the cursor stays in Description. */
function shutSuggest() {
  const box = document.getElementById('sug'); if (!box || box.hidden) return false;
  sugShut = true; box.closest('.led').querySelector('input[id^=d_]').focus(); box.hidden = true; return true;
}
const sugBtn = (act, v, html, cls = '') => `<button class="${cls}" data-act="${act}" data-v="${esc(v)}" tabindex="-1">${html}</button>`;
function markWord(t, q) {
  const w = q.split(/\s+/)[0], i = w ? t.toLowerCase().indexOf(w.toLowerCase()) : -1;
  return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + w.length)) + '</mark>' + esc(t.slice(i + w.length));
}
/* Under Description, only while it has the cursor. */
function drawSuggest() {
  const box = document.getElementById('sug'); if (!box) return;
  const led = box.closest('.led'), input = led.querySelector('input[id^=d_]'), a = document.activeElement;
  box.hidden = readOnly() || sugShut || !(a === input || box.contains(a));
  if (box.hidden) return;
  const q = descTyped ? input.value.trim() : '';
  const item = (t, small) => sugBtn('descpick', t, `<span>${markWord(t, q)}</span>${small ? `<small>${esc(small)}</small>` : ''}`);
  if (q) {
    const m = matchDescriptions(store, q, led.dataset.l);
    box.innerHTML = `<div class="suglist">${m.list.map(x => item(x.t, x.g)).join('')}${m.used.map(x => item(x.t, 'Used before')).join('')}${hasDesc(store.settings, q) ? '' : sugBtn('descsave', q, `<span>+ Save “${esc(q)}” to my list</span>`, 'save')}</div>`;
  } else {
    const x = box.querySelector('.sugtabs')?.scrollLeft || 0;
    const rows = descTab === 'Recent' ? recentDescriptions(store, led.dataset.l) : descList(store.settings).filter(d => d.g === descTab).map(d => d.t);
    box.innerHTML = `<div class="sugtabs">${['Recent', ...DESC_GROUPS].map(g => sugBtn('descgroup', g, esc(g), g === descTab ? 'on' : '')).join('')}</div>
      <div class="suglist">${rows.map(t => item(t)).join('') || `<p class="muted">${descTab === 'Recent' ? 'Nothing used yet.' : 'Nothing saved yet. Type your own words above.'}</p>`}${sugBtn('descedit', '', 'Edit this list', 'editl')}</div>`;
    box.querySelector('.sugtabs').scrollLeft = x;
  }
  if (MOUSE.matches) box.insertAdjacentHTML('beforeend', `<div class="sugnav">${sugBtn('prevbox', '', '', 'btn')}${sugBtn('nextbox', '', '', 'btn on')}</div>`);
  nextLabel();
  fitSuggest();
}
/* The list takes what is left above the keyboard, with Back and Next under it, and scrolls inside itself. While typing it keeps the room
   measured when the page was placed: fewer rows make it shorter, and nothing above it moves. */
function fitSuggest() {
  const list = document.querySelector('#sug:not([hidden]) .suglist'); if (!list || MOUSE.matches) return;
  const box = list.parentNode, room = sugRoom || keyboardTop() - box.getBoundingClientRect().top;
  const others = () => [...box.children].reduce((h, c) => c === list ? h : h + c.offsetHeight, box.clientTop);
  box.classList.remove('short');
  let rest = others();
  if (room - rest < 44) { box.classList.add('short'); rest = others(); } // a short phone: the group tabs give way to the list
  list.style.maxHeight = Math.max(44, room - rest) + 'px';
}
document.addEventListener('input', e => { if (e.target.matches?.('.led input[id^=d_]')) { descTyped = true; sugShut = false; drawSuggest(); } });
/* a computer keyboard reaches the rows with the arrows; Tab goes on to Seconds as before */
document.addEventListener('keydown', e => {
  const sug = document.getElementById('sug'); if (!sug || sug.hidden) return;
  const input = sug.closest('.led').querySelector('input[id^=d_]'), rows = [...sug.querySelectorAll('.suglist button')];
  const i = rows.indexOf(e.target);
  if (e.target !== input && i < 0) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); rows[Math.min(rows.length - 1, i + 1)]?.focus(); }
  else if (i >= 0 && e.key === 'ArrowUp') { e.preventDefault(); (i ? rows[i - 1] : input).focus(); }
});
/* The words go into the box, the cursor to Seconds or Amount. */
function useDesc(text) {
  const o = openLine(); if (!o) return;
  const input = o.led.querySelector('input[id^=d_]');
  oneStep([curP()], '', () => { o.l.desc = input.value = text; descTyped = false; touchP(curP()); autoRate(input); }); refresh();
  putCursor(o.order[1] + '_' + o.l.id);
}
ACT.descgroup = el => { descTab = el.dataset.v; drawSuggest(); };
ACT.descpick = el => useDesc(el.dataset.v);
ACT.descsave = el => {
  const t = el.dataset.v;
  if (saveDesc(store.settings, t, DESC_MINE)) {
    touchS();
    toast(`Saved in ${DESC_MINE}.`, 0, () => { removeDesc(store.settings, t); touchS(); drawSuggest(); });
  }
  useDesc(t);
};
/* The list editor, the same in the sheet from a line and in Settings › Line suggestions. */
function descRows() {
  const ro = readOnly(), list = descList(store.settings);
  return [...DESC_GROUPS].reverse().map(g => {
    const rows = list.filter(x => x.g === g);
    return `<div class="lbl sm">${esc(g)} · ${rows.length}</div>` + rows.map(x => ro ? `<div class="descit ro"><span>${esc(x.t)}</span></div>` : `<div class="descit"><span>${esc(x.t)}</span>
      <select data-descmove="${esc(x.t)}" aria-label="Group of ${esc(x.t)}">${DESC_GROUPS.map(k => `<option ${k === x.g ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select>
      <button class="btn sq danger" data-act="descrm" data-v="${esc(x.t)}" aria-label="Remove ${esc(x.t)}">×</button></div>`).join('');
  }).join('');
}
const descEditor = () => `<div id="descedit" class="stack">${readOnly() ? '' : `<div class="descadd" data-keep><input type="text" id="descnew" aria-label="New description" placeholder="New description" autocomplete="off" enterkeyhint="done"><button class="btn on" data-act="descadd">Add</button></div>`}
  <div id="descrows">${descRows()}</div></div>`;
const redrawRows = () => { const e = document.getElementById('descrows'); if (e) e.innerHTML = descRows(); };
ACT.descedit = () => {
  document.activeElement?.blur?.();
  openSheet(`<h2>Descriptions</h2>${descEditor()}<div class="acts"><button class="btn" data-act="closesheet">Close</button></div>`);
};
ACT.descadd = () => {
  const input = document.getElementById('descnew'), t = input?.value.trim(); if (!t) return;
  if (!saveDesc(store.settings, t, DESC_MINE)) return toast('Already in the list.');
  input.value = ''; touchS(); redrawRows(); toast(`Added to ${DESC_MINE}.`);
};
ACT.descrm = el => { removeDesc(store.settings, el.dataset.v); touchS(); redrawRows(); };
document.addEventListener('change', e => { const t = e.target.dataset?.descmove; if (t === undefined || readOnly()) return; moveDesc(store.settings, t, e.target.value); touchS(); redrawRows(); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.id === 'descnew') { e.preventDefault(); ACT.descadd(); } });

TABS.pay = p => {
  const tiers = p.mode === 'tiers', bk = payBook(store, p), g = bk.scope === 'group';
  return `<section class="card stack">
    <dl class="kv"><dt>${g ? 'Project total (approved quotes)' : 'Project total'}</dt><dd class="money">${bk.total === null ? '—' : rs(bk.total)}</dd>
      <dt>${g ? 'Project received' : 'Received'}</dt><dd class="money" data-calc="precv"></dd>
      <dt>${g ? 'Project balance due' : 'Balance due'}</dt><dd class="money" data-calc="ppend"></dd></dl>
    ${bk.advance > 0 ? `<div class="muted">Advance received ${rs(bk.advance)}</div>` : ''}
    ${store.meta.scFile ? `<div class="muted sc-note">${SC_LINE} · updated ${esc(scWhen() || '—')}</div>` : scNote()}
    ${!isCommitted(p) ? `<div class="infobox">${kindOf(p) === 'supervision' ? 'The balance counts on the dashboard once the status is Sent.' : 'Balances count on the dashboard once the status is Approved, In Progress or Closed.'}</div>` : ''}
    ${tiers && !p.selectedTier ? `<div class="infobox">No option chosen yet. Tick the approved option on the Quote tab to set the total.</div>` : ''}
  </section>
  <section class="card stack"><h2>Payments received</h2>${instRows(bk)}</section>
  <section class="card"><label class="check"><input type="checkbox" id="pdf_pay" data-bind="pdf:showPayment" ${p.pdf.showPayment ? 'checked' : ''}> Show payments received on the PDF</label></section>`;
};

/* ---------- versions (v1.4.0) ---------- */
TABS.versions = p => {
  const vs = versionsOf(p);
  const when = iso => iso ? new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const rows = vs.slice().reverse().map(v => `<div class="list-row" style="cursor:default"><div class="grow">
      <b>${revName(v.rev)} · ${esc(quoteNo(store, v.p))}</b>
      <small>${v.current ? 'Editing now' : 'Saved ' + when(v.savedAt)} · ${rs(projectValue(v.p))}</small></div>
      <button class="btn sm" data-act="viewver" data-v="${v.rev}">View</button>
      <button class="btn sm" data-act="pdf" data-rev="${v.rev}">PDF</button></div>`).join('');
  const opt = sel => vs.map(v => `<option value="${v.rev}" ${v.rev === sel ? 'selected' : ''}>${revName(v.rev)}${v.current ? ' (now)' : ''}</option>`).join('');
  return `<div class="lbl">Versions</div>
    <section class="card">${rows}</section>
    ${vs.length > 1 ? `<section class="card stack"><h2>Compare</h2>
      <div class="row"><select id="cmpa" class="grow" aria-label="From">${opt(vs[vs.length - 2].rev)}</select><span class="muted">→</span>
        <select id="cmpb" class="grow" aria-label="To">${opt(vs[vs.length - 1].rev)}</select><button class="btn" data-act="compare">Compare</button></div></section>` : ''}
    <section class="card stack"><h2>New revision</h2>
      <div class="muted" style="font-size:13px">Already sent this quote and need to change it? Start a revision. The sent version is kept here, and the number gets -R${p.rev + 1}.</div>
      <button class="btn" data-act="newrev" style="justify-self:start">Start revision R${p.rev + 1}</button></section>`;
};
function versionHtml(v) {
  const q = v.p, tiers = q.mode === 'tiers';
  const line = l => `<tr><td>${esc(l.desc || '—')}</td><td class="r">${l.type === 'lump' ? '' : `${secText(l.sec)} × ${inr(num(l.rate))}`}</td><td class="r">${rs(lineAmount(l))}</td></tr>`;
  const bills = q.sections.map((sec, i) => `<div class="vbill"><b>${esc(secTitle(q, i))}${tiers && q.selectedTier === sec.id ? ' · approved' : ''}</b>
      <table class="vt"><thead><tr><th>Description</th><th class="r">Sec × Rate</th><th class="r">Amount</th></tr></thead><tbody>${sec.lines.map(line).join('')}</tbody></table>
      ${secDiscount(sec) ? `<div class="totrow"><span class="muted">Discount</span><span class="money">− ${rs(secDiscount(sec))}</span></div>` : ''}
      <div class="totrow"><span>Total</span><span class="money">${rs(secNet(sec))}</span></div></div>`).join('');
  const notes = (q.blocks || []).filter(b => (b.items || []).length).map(b => `<details><summary>${esc(b.heading || b.title)}</summary><ul>${b.items.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>`).join('');
  return `<div class="muted" style="font-size:13px">${esc(q.name)} · ${esc(q.client || '')} · ${fmtDate(q.date)}</div>
    ${bills}<div class="totrow net"><span>${tiers ? 'Option total' : 'Project total'}</span><span class="money">${rs(projectValue(q))}</span></div>${notes}`;
}
ACT.viewver = el => {
  const p = curP(); const v = versionsOf(p).find(x => x.rev === num(el.dataset.v)); if (!v) return;
  openSheet(`<h2>${revName(v.rev)} · ${esc(quoteNo(store, v.p))}</h2><div class="stack vview">${versionHtml(v)}</div>
    <div class="acts"><button class="btn" data-act="closesheet">Close</button>
    ${v.current ? '' : `<button class="btn" data-act="restorerev" data-v="${v.rev}">Restore</button>`}
    <button class="btn primary" data-act="pdf" data-rev="${v.rev}">PDF</button></div>`);
};
ACT.compare = () => {
  const p = curP(); const vs = versionsOf(p);
  const a = vs.find(v => v.rev === num(document.getElementById('cmpa').value)), b = vs.find(v => v.rev === num(document.getElementById('cmpb').value));
  if (!a || !b || a === b) return toast('Pick two different versions.');
  const d = diffVersions(a.p, b.p);
  const arrow = (x, y, f = rs) => `${f(x)} → <b>${f(y)}</b>`;
  const lv = v => !v ? '' : v.sec !== undefined ? `${secText(v.sec)} sec × ${rs(v.rate)} = ${rs(v.amount)}` : rs(v.amount);
  const tag = c => `<span class="tag ${c}">${{ added: 'Added', removed: 'Removed', changed: 'Changed' }[c]}</span>`;
  const bills = d.bills.map(bl => `<div class="vbill"><div><b>${esc(bl.label)}</b> ${tag(bl.change)}</div>
      <div class="totrow"><span class="muted">Bill total</span><span>${arrow(bl.netFrom, bl.netTo)}</span></div>
      ${bl.discountFrom !== null && bl.discountFrom !== undefined ? `<div class="totrow"><span class="muted">Discount</span><span>${arrow(bl.discountFrom, bl.discountTo)}</span></div>` : ''}
      ${bl.durFrom !== null && bl.durFrom !== undefined ? `<div class="totrow"><span class="muted">Screen time</span><span>${arrow(bl.durFrom, bl.durTo, x => x + ' sec')}</span></div>` : ''}
      ${(bl.lines || []).map(l => `<div class="dline">${tag(l.change)} <b>${esc(l.desc || '—')}</b>${l.descFrom ? ` <span class="muted">(was “${esc(l.descFrom)}”)</span>` : ''}
        <div class="muted">${l.change === 'added' ? lv(l.to) : l.change === 'removed' ? lv(l.from) : `${lv(l.from)} → <b>${lv(l.to)}</b>`}</div></div>`).join('')}</div>`).join('');
  const fields = d.fields.map(x => `<div class="totrow"><span class="muted">${esc(x.label)}</span><span>${esc(x.from)} → <b>${esc(x.to)}</b></span></div>`).join('');
  const notes = d.notes.map(n => `<div class="dline">${tag(n.change)} <b>${esc(n.title)}</b>${n.added.map(t => `<div class="add">+ ${esc(t)}</div>`).join('')}${n.removed.map(t => `<div class="del">− ${esc(t)}</div>`).join('')}</div>`).join('');
  const none = !fields && !bills && !notes;
  openSheet(`<h2>${revName(a.rev)} → ${revName(b.rev)}</h2><div class="stack vview" id="cmpout">
    <div class="totrow net"><span>Project total</span><span>${arrow(d.totalFrom, d.totalTo)}</span></div>
    ${d.totalTo !== d.totalFrom ? `<div class="muted" style="font-size:13px">${d.totalTo > d.totalFrom ? 'Up' : 'Down'} ${rs(Math.abs(d.totalTo - d.totalFrom))}</div>` : ''}
    ${fields ? `<div class="lbl sm">Details</div>${fields}` : ''}${bills ? `<div class="lbl sm">Bills</div>${bills}` : ''}${notes ? `<div class="lbl sm">Notes</div>${notes}` : ''}
    ${none ? '<div class="muted">No differences.</div>' : ''}</div>
    <div class="acts"><button class="btn primary" data-act="closesheet">Done</button></div>`);
};

TABS.terms = p => {
  const s = store.settings;
  const place = { quote: 'Under quotation', breakdown: 'Under each breakdown', end: 'Last page' };
  const blocks = p.blocks.map((b, i) => `<div class="blk">
    <div class="t"><b>${esc(b.title)}</b><span class="where">${place[b.placement]}</span>
      <button class="iconbtn" data-act="blkmenu" data-b="${b.id}" aria-label="Block options">${I.more}</button></div>
    ${b.style === 'bank' ? (bk => `<div class="muted" style="font-size:13px">${esc(bk.accName)} · ${esc(bk.bank)} · A/C ${esc(bk.accNo)} · IFSC ${esc(bk.ifsc)}<br>Choose the account above. Edit accounts in Settings.</div>`)(bankOf(store, p)) : `
    <label class="f">Heading on the PDF<input type="text" id="bh_${b.id}" data-bind="blk:${b.id}:heading" value="${esc(b.heading)}"></label>
    <label class="f">One point per line<textarea id="bi_${b.id}" data-bind="blk:${b.id}:items" data-lines rows="${Math.min(10, (b.items || []).length + 2)}">${esc((b.items || []).join('\n'))}</textarea></label>`}
  </div>`).join('');
  const unused = s.blocks.filter(lb => !p.blocks.some(b => b.libId === lb.id));
  return `<section class="card stack">
    <div class="grid2">
      <label class="f">Template<select id="t_tpl" data-bind="p:templateId">${s.templates.filter(t => (t.kind || 'quote') === kindOf(p)).map(t => `<option value="${t.id}" ${t.id === p.templateId ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
      <label class="f">Signed by<select id="t_sig" data-bind="p:signatoryId">${s.signatories.map(g => `<option value="${g.id}" ${g.id === p.signatoryId ? 'selected' : ''}>${esc(g.name + ' – ' + g.title)}</option>`).join('')}</select></label>
    </div>
    <label class="f">Bank account on the PDF<select id="t_bank" data-bind="p:bankId" data-re>${s.banks.map(b => `<option value="${b.id}" ${bankOf(store, p).id === b.id ? 'selected' : ''}>${esc(b.label)}</option>`).join('')}</select></label>
    <button class="btn sm" data-act="applytpl" style="justify-self:start">Reset notes from template</button>
    <div class="muted" style="font-size:12.5px">Changes here apply to this quote only. Use ⋯ → “Save to library” to keep a change for future quotes.</div>
  </section>
  <section class="card stack"><h2>Notes on this quote</h2>${blocks || '<div class="muted">No notes on this quote.</div>'}
    ${unused.length ? `<div class="row"><select id="addblk" class="grow" aria-label="Add from library">${unused.map(b => `<option value="${b.id}">${esc(b.title)}</option>`).join('')}</select><button class="btn" data-act="addblk">Add</button></div>` : ''}
  </section>`;
};

TABS.pdf = p => {
  const o = p.pdf;
  return `<section class="card stack"><h2>Layout</h2>
    <div class="grid2">
      <label class="f">Title<input type="text" id="o_title" data-bind="pdf:title" value="${esc(o.title)}"></label>
      <label class="f">Copy label<input type="text" id="o_copy" data-bind="pdf:copyLabel" value="${esc(o.copyLabel)}"></label>
    </div>
    ${kindOf(p) === 'supervision' ? '' : `<div class="f" style="font-size:12px;color:var(--muted)">Pages<div class="seg small" style="margin-top:4px">
      <button class="${!p.singlePage ? 'on' : ''}" data-act="layout" data-v="two">Summary + breakdown</button>
      <button class="${p.singlePage ? 'on' : ''}" data-act="layout" data-v="single">Single page</button></div></div>
    ${p.singlePage ? '' : `<label class="check"><input type="checkbox" id="o_min" data-bind="pdf:showMinutes" ${o.showMinutes !== false ? 'checked' : ''}> “Min:Sec” column in the breakdown</label>`}
`}
    <label class="check"><input type="checkbox" id="o_pay" data-bind="pdf:showPayment" ${o.showPayment ? 'checked' : ''}> Payments received</label>
    <label class="check"><input type="checkbox" id="o_sig" data-bind="pdf:showSignature" ${o.showSignature !== false ? 'checked' : ''}> Signature block</label>
    <label class="check"><input type="checkbox" id="o_gst" data-bind="pdf:showGst" data-re ${o.showGst !== false ? 'checked' : ''}> GST line under the table</label>
    ${o.showGst !== false ? `<label class="f">GST line text<input type="text" id="o_gstt" data-bind="pdf:gstText" value="${esc(o.gstText)}"></label>` : ''}
    <button class="btn" data-act="pdf">${I.pdf}Preview & export PDF</button>
  </section>
`;
};

/* ---------- settings ---------- */
/* ---------- Settings (v1.12.0: grouped list › page › sub-page › one item) ---------- */
const setRow = (attrs, icon, title, sub = '', cls = '') => `<button class="setrow ${cls}" ${attrs}><span class="setic">${icon}</span><span class="settxt"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="chev">›</span></button>`;
const setList = rows => `<div class="card setlist">${rows}</div>`;
const lastSyncText = () => store.meta.lastSync ? new Date(store.meta.lastSync).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '';
/* What the Drive says about this account, in the words each mode has always used. */
function driveBox() {
  const who = Drive.user()?.email || store.meta.syncAccount || '';
  const ownerEmail = Drive.owner();
  const mode = store.meta.syncMode;
  const last = lastSyncText();
  const moveBtn = label => `<button class="btn primary" data-act="movedata" style="justify-self:start">${label}</button>`;
  if (Drive.needsUpgrade()) return `<div class="warnbox">Tap <b>Reconnect</b> once so this account can use the shared studio data.</div>`;
  if (mode === 'move') return `<div class="warnbox stack"><div><b>${esc(who)}</b> is the new studio data account. The quotes are still in the old account's Drive. Tap <b>Move studio data here</b> to copy the quotes, every backup and every PDF into this account. Nothing is deleted; the old folder stays as an archive.</div>${moveBtn('Move studio data here')}</div>`;
  if (mode === 'owner' && Drive.state.moveSource) return `<div class="warnbox stack"><div>Some files from the old account were not copied yet. Tap to finish the move; files already copied are skipped.</div>${moveBtn('Finish the move')}</div>`;
  if (mode === 'owner') return `<div class="okbox">Studio data account: <b>${esc(who)}</b>. Quotes, PDFs and the 9 PM daily backup are in “${Drive.FOLDER}” in this Drive.${last ? ' Last sync ' + last + '.' : ''}</div>`;
  if (mode === 'shared') return `<div class="okbox">Signed in as <b>${esc(who)}</b>. Studio data is owned by <b>${esc(ownerEmail)}</b> · you have <b>Editor</b> access.${last ? ' Last sync ' + last + '.' : ''}</div>`;
  if (mode === 'view') return `<div class="okbox">Signed in as <b>${esc(who)}</b>. Studio data is owned by <b>${esc(ownerEmail)}</b> · you have <b>View only</b> access, so quotes cannot be changed on this account.${last ? ' Last sync ' + last + '.' : ''}</div>`;
  if (isDemo() && !Drive.studio() && (mode === 'noaccess' || mode === 'private')) return `<div class="warnbox">Signed in as <b>${esc(who)}</b>. This phone has no demo studio yet, so nothing is saved to Drive. Tap Change studio, then Use my own Drive.</div>`;
  if (mode === 'noaccess' || mode === 'private') return `<div class="warnbox">Signed in as <b>${esc(who)}</b>. Studio data is owned by <b>${esc(ownerEmail)}</b>, and this account has not been given access yet. Nothing is saved to Drive from here. Ask ${esc(ownerEmail)} to add <b>${esc(who)}</b> in Settings → Who has access, then tap Sync now.</div>`;
  return `<div class="okbox">Connected${who ? ' as <b>' + esc(who) + '</b>' : ''}.${last ? ' Last sync ' + last + '.' : ''}</div>`;
}
function studioLine(mode) {
  const st = Drive.studio(), role = mode === 'owner' ? 'owner' : mode === 'shared' ? 'Editor' : mode === 'view' ? 'View only' : '';
  return st ? `Studio: <b>${esc(st.name)}</b> (linked) · owned by ${esc(st.ownerEmail)}${role && role !== 'owner' ? ' · you are ' + role : role ? ' · you are the owner' : ''}`
    : isDemo() ? `Studio: <b>none yet</b> · connect a demo studio or use your own Drive`
    : `Studio: <b>VishwaaFX</b> (default) · owned by ${esc(Drive.owner())}${role && role !== 'owner' ? ' · you are ' + role : ''}`;
}
const studioSwitchBtns = () => `<button class="btn sm" data-act="studiopaste">Connect another studio</button><button class="btn sm" data-act="studiomine">Use my own Drive</button>
    ${Drive.studio() && !isDemo() ? `<button class="btn sm" data-act="studioback">Back to the default studio</button>` : ''}`;
const previewNote = () => IN_ARTIFACT ? `<div class="infobox">This is the preview copy. Drive sync works in the installed app, once it's hosted at your own address (see the setup guide).</div>` : '';
const clientIdFields = () => `<label class="f">Google OAuth Client ID<input type="text" id="cid" value="${esc(Drive.clientId())}" placeholder="xxxxxxxx.apps.googleusercontent.com"></label>`;
function syncPage() {
  if (!Drive.isConnected()) return `<section class="card stack">${previewNote()}
      <div class="muted" style="font-size:13px">Everything is saved on this device. Connect Google Drive to sync across phone and computer and keep PDFs and daily backups in Drive.</div>
      ${clientIdFields()}
      <div class="f" style="font-size:12px">Authorised redirect URI and JavaScript origin<div class="codebox">${esc(Drive.redirectUri())}</div></div>
      <button class="btn primary" data-act="connect" style="justify-self:start">Connect Google Drive</button></section>`;
  const mode = store.meta.syncMode, box = driveBox();
  const reauth = Drive.needsUpgrade() ? 'Reconnect (needed)' : 'Switch account';
  return `<section class="card stack">${previewNote()}<div style="font-size:13.5px">${studioLine(mode)}</div>
      ${studioErr ? `<div class="warnbox stack"><div>This ${dev()} holds another studio's quotes. Tap ${isDemo() ? '' : `<b>Back to ${Drive.studio() ? 'the default studio' : esc(studioName())}</b> or `}<b>Connect another studio</b>.</div><div class="row">${studioSwitchBtns()}</div></div>` : ''}${box}
      <button class="btn ${box.includes('data-act="movedata"') ? '' : 'primary'}" data-act="syncnow" style="justify-self:start">Sync now</button></section>
    ${setList(setRow('data-act="reauth"', I.out, reauth, 'Sign in with another Google account')
      + setRow('data-act="setsec" data-v="studio"', I.layout, 'Change studio', 'Connect another studio · use my own Drive')
      + (mode === 'owner' && Drive.studioFolderId() ? setRow('data-act="studiocopy"', I.doc, 'Copy studio link', 'To connect another phone to this studio') : '')
      + setRow('data-act="setsec" data-v="signin"', I.gear, 'Sign-in setup', 'Only for a copy hosted elsewhere'))}`;
}
const studioPage = () => `<section class="card stack" id="studio"><div style="font-size:13.5px">${studioLine(store.meta.syncMode)}</div>${studioSwitchBtns()}</section>`;
const signInPage = () => `<section class="card stack">${clientIdFields()}
    <div class="f" style="font-size:12px">Authorised redirect URI and JavaScript origin<div class="codebox">${esc(Drive.redirectUri())}</div><div class="codebox">${esc(location.origin)}</div></div>
    <div class="row"><button class="btn sm" data-act="lockcid">Save</button><button class="btn sm" data-act="lockcidreset">Use the built-in one</button></div></section>`;
const accessPage = () => `<section class="card stack" id="access">
      <div class="muted" style="font-size:12.5px">Accounts that can open the studio data: the “${Drive.FOLDER}” folder (quotes and PDFs) and the “${Drive.BACKUP_FOLDER}” folder. Add and Remove change both.</div>
      <div id="accesslist"><div class="muted" style="font-size:13px">Loading…</div></div>
      <label class="f">Add an account<input type="email" id="sharemail" placeholder="name@gmail.com" autocomplete="off"></label>
      <div class="row"><select id="sharerole" aria-label="Access" class="grow"><option value="writer">Editor</option><option value="reader">View only</option></select>
        <button class="btn" data-act="share">Add</button></div>
      <div class="infobox" style="font-size:12.5px">A new account must first be added as a test user in Google Cloud (Google Auth Platform → Audience → Test users), or Google will not let it sign in.</div></section>`;
/* how the studio finds the payments file: find (default studio), link, or none */
function payChoice() {
  const rc = store.settings.scReceipts || { mode: Drive.studio() ? 'none' : 'find', id: '' };
  return { rc, cur: Drive.studio() && rc.mode === 'find' ? 'none' : rc.mode };
}
function paymentsPage() {
  const scLine = store.meta.scFile
    ? `<div class="muted" style="font-size:12.5px">Payments from Studio Console: ${SC.count} receipts${SC.at ? ', updated ' + scWhen() : ''}. ${SC_LINE}.</div>`
    : `<div class="warnbox" style="font-size:12.5px">Studio Console payments not found on this ${dev()} yet. Sync, or check the file is shared with this account.</div>`;
  return `<section class="card stack">${paymentsBlock(store.meta.syncMode, scLine)}</section>`;
}
function paymentsBlock(mode, scLine) {
  const { rc, cur } = payChoice();
  const label = { find: 'Found by name (default studio)', link: 'The file from a pasted link', none: 'No payments file' }[cur];
  if (mode !== 'owner') return `<div class="muted" style="font-size:12.5px">This studio uses: ${esc(label)}. Only the studio account can change it.</div>${cur === 'none' ? '' : scLine}`;
  const opt = (v, t) => `<button class="btn sm ${cur === v ? 'on' : ''}" data-act="paymode" data-v="${v}" aria-pressed="${cur === v}">${t}</button>`;
  return `<div class="row">${Drive.studio() ? '' : opt('find', 'Find it')}${opt('link', 'Paste link')}${opt('none', 'None')}</div>
    <div class="muted" style="font-size:12.5px">Now: ${esc(label)}.</div>
    <label class="f">Link to the payments file<input type="text" id="paylink" placeholder="https://drive.google.com/file/d/…" value="${rc.mode === 'link' ? 'https://drive.google.com/file/d/' + esc(rc.id) + '/view' : ''}"></label>
    <button class="btn sm" data-act="paysave" style="justify-self:start">Use this link</button>${cur === 'none' ? '' : scLine}`;
}
/* The grey lines under the Google Drive rows. The access count is the one last read on its page: Settings asks Drive nothing. */
const accessKey = () => `${Drive.user()?.email || store.meta.syncAccount || ''} ${Drive.studio()?.folderId || ''}`;
function driveSubs() {
  const who = Drive.user()?.email || store.meta.syncAccount || '', mode = store.meta.syncMode;
  const d = store.meta.lastSync ? new Date(store.meta.lastSync) : null;
  const at = d ? d.toLocaleString('en-IN', d.toDateString() === new Date().toDateString() ? { timeStyle: 'short' } : { dateStyle: 'medium' }) : '';
  const state = Drive.needsUpgrade() ? 'Reconnect needed' : mode === 'move' ? 'Move studio data' : mode === 'noaccess' || mode === 'private' ? 'No access yet' : at ? 'Synced ' + at : 'Connected';
  const n = ui.access?.key === accessKey() ? ui.access.n : null;
  return {
    sync: !Drive.isConnected() ? 'Not connected' : [state, who].filter(Boolean).join(' · '),
    access: n === null ? 'Accounts that can open the studio' : n <= 1 ? 'Only you' : `${n} accounts`,
    payments: payChoice().cur === 'none' ? 'No payments file' : !store.meta.scFile ? `Not found on this ${dev()} yet` : `${SC.count} receipts${SC.at ? ' · updated ' + scWhen() : ''}`,
    backup: Drive.isConnected() ? 'Daily at 9 PM · download, restore' : 'Download, restore'
  };
}
/* A page for something that is gone (deleted here or on another phone) goes back to its list. */
function leaveItem() {
  route = { ...parentOf(route), kind: route.kind, up: route.up };
  if (route.up) { route.up = false; setTimeout(() => history.back()); } // its list is the entry before this one
  else try { history.replaceState(route, ''); } catch {}
  return VIEWS[route.name]();
}
const delAtEnd = (act, id, label) => `<button class="btn danger block" data-act="${act}" data-v="${id}">${label}</button>`;
const lastFour = no => { const d = String(no || '').replace(/\s+/g, ''); return !d ? 'no account number' : d.length > 4 ? '•••• ' + d.slice(-4) : '••••'; };
function bankItem(b) {
  return { title: b.label || 'Bank account', back: true, body: `<section class="card stack">
      <label class="f">Account label<input type="text" id="bk_l_${b.id}" data-bind="bank:${b.id}:label" data-title="Bank account" value="${esc(b.label)}" style="font-weight:700"></label>
      <label class="f">Account name<input type="text" id="bk_n_${b.id}" data-bind="bank:${b.id}:accName" value="${esc(b.accName)}"></label>
      <div class="grid2"><label class="f">Bank<input type="text" id="bk_b_${b.id}" data-bind="bank:${b.id}:bank" value="${esc(b.bank)}"></label>
      <label class="f">Branch<input type="text" id="bk_br_${b.id}" data-bind="bank:${b.id}:branch" value="${esc(b.branch)}"></label>
      <label class="f">Account number<input type="text" id="bk_no_${b.id}" data-bind="bank:${b.id}:accNo" value="${esc(b.accNo)}"></label>
      <label class="f">IFSC<input type="text" id="bk_if_${b.id}" data-bind="bank:${b.id}:ifsc" value="${esc(b.ifsc)}"></label></div>
      <label class="f">Mobile on the PDF (optional)<input type="tel" id="bk_m_${b.id}" data-bind="bank:${b.id}:mobile" value="${esc(b.mobile || '')}"></label></section>
    ${delAtEnd('delbank', b.id, 'Remove this account')}` };
}
VIEWS.settings = listOnly => {
  const s = ensureGst(store.settings); const c = s.company; const g = s.gst;
  const connected = Drive.isConnected();
  const theme = (() => { try { return localStorage.getItem('vfxq.theme') || 'system'; } catch { return 'system'; } })();
  const sigs = s.signatories.map(g => `<div class="blk"><div class="grid2">
      <label class="f">Name<input type="text" id="sg_n_${g.id}" data-bind="sig:${g.id}:name" value="${esc(g.name)}"></label>
      <label class="f">Title<input type="text" id="sg_t_${g.id}" data-bind="sig:${g.id}:title" value="${esc(g.title)}"></label></div>
      <div class="row"><label class="f grow">Phone<input type="tel" id="sg_p_${g.id}" data-bind="sig:${g.id}:phone" value="${esc(g.phone)}"></label>
      <button class="btn danger sm" data-act="delsig" data-v="${g.id}" style="align-self:end">Remove</button></div></div>`).join('');
  const drive = driveSubs();
  const SEC = {
    letterhead: { title: 'Letterhead', icon: I.building, sub: () => (c.name ? c.name + ' · ' : '') + 'name, address, logo', body: () => `
    <div class="logo-prev"><img src="${s.logo || 'logo.png'}" alt="Logo"></div>
    <div class="row"><label class="btn sm" for="logofile">Change logo</label><input type="file" id="logofile" accept="image/png,image/jpeg" hidden data-act-change="logo">${s.logo ? '<button class="btn sm" data-act="resetlogo">Use original logo</button>' : ''}</div>
    <label class="f">Studio name<input type="text" id="c_name" data-bind="set:company.name" value="${esc(c.name)}"></label>
    <label class="f">Line under the name<input type="text" id="c_sub" data-bind="set:company.sub" value="${esc(c.sub)}"></label>
    <label class="f">Address line 1<input type="text" id="c_a1" data-bind="set:company.address1" value="${esc(c.address1)}"></label>
    <label class="f">Address line 2<input type="text" id="c_a2" data-bind="set:company.address2" value="${esc(c.address2)}"></label>
    <div class="grid2"><label class="f">Email<input type="email" id="c_em" data-bind="set:company.email" value="${esc(c.email)}"></label>
    <label class="f">Mobile<input type="tel" id="c_mob" data-bind="set:company.mobile" value="${esc(c.mobile)}"></label></div>
  ` },
    banks: { title: 'Bank accounts', icon: I.bank, sub: () => `${s.banks.length} ${s.banks.length === 1 ? 'account' : 'accounts'}`, page: () => `<section class="card stack"><div class="grid2 one">
      <label class="f">Project quotes use<select id="db_q" data-bind="set:defaultBank.quote">${s.banks.map(b => `<option value="${b.id}" ${s.defaultBank.quote === b.id ? 'selected' : ''}>${esc(b.label)}</option>`).join('')}</select></label>
      <label class="f">Supervision bills use<select id="db_s" data-bind="set:defaultBank.supervision">${s.banks.map(b => `<option value="${b.id}" ${s.defaultBank.supervision === b.id ? 'selected' : ''}>${esc(b.label)}</option>`).join('')}</select></label></div></section>
    ${setList(s.banks.map(b => setRow(`data-act="setitem" data-v="${b.id}"`, I.bank, esc(b.label || 'Bank account'), esc([b.bank, lastFour(b.accNo)].filter(Boolean).join(' · ')))).join(''))}
    <button class="btn block" data-act="addbank">${I.plus}Add bank account</button>` },
    sign: { title: 'Who signs', icon: I.pen, sub: () => `${s.signatories.length} ${s.signatories.length === 1 ? 'person' : 'people'}`, body: () => `${sigs}<button class="btn sm" data-act="addsig" style="justify-self:start">${I.plus}Add signatory</button>` },
    gst: { title: 'GST details', icon: I.percent, sub: () => `${g.rate}% · ${g.gstin ? 'GSTIN saved' : 'GSTIN not set'}`, body: () => `
    <label class="f">GST rate (%)<input type="text" inputmode="decimal" id="g_rate" data-bind="set:gst.rate" data-int value="${g.rate}"></label>
    <label class="f">Studio legal name<input type="text" id="g_legal" data-bind="set:gst.legalName" value="${esc(g.legalName)}" placeholder="As registered for GST"></label>
    <label class="f">Studio GSTIN<input type="text" id="g_gstin" data-bind="set:gst.gstin" data-re value="${esc(g.gstin)}" maxlength="15" autocapitalize="characters" class="caps" placeholder="15 characters"></label>
    ${g.gstin && g.gstin.trim().length !== 15 ? `<div class="warnbox">A GSTIN has 15 characters; this one has ${g.gstin.trim().length}.</div>` : ''}
    <label class="f">Studio state<select id="g_state" data-bind="set:gst.state">${GST_STATES.map(([n]) => `<option value="${esc(n)}" ${g.state === n ? 'selected' : ''}>${esc(stateLabel(n))}</option>`).join('')}</select></label>
    <div class="muted" style="font-size:12.5px">New final bills start at ${esc(String(g.rate))}% GST; the rate can be changed on one bill. Clients in ${esc(g.state)} get CGST + SGST, clients in another state get IGST. These details are saved with your studio data, not in the app code.</div>
  ` },
    numbers: { title: 'Numbers & validity', icon: I.hash, sub: () => `${s.numberPrefix} · ${s.supPrefix} · ${g.invPrefix || 'INV'} · valid ${s.validityDays} days`, body: () => `
    <div class="grid2"><label class="f">Quote prefix<input type="text" id="c_pre" data-bind="set:numberPrefix" value="${esc(s.numberPrefix)}"></label>
    <label class="f">Valid for (days)<input type="text" inputmode="numeric" id="c_val" data-bind="set:validityDays" data-int value="${s.validityDays}"></label>
    <label class="f">Supervision prefix<input type="text" id="c_spre" data-bind="set:supPrefix" value="${esc(s.supPrefix)}"></label>
    <label class="f">Final bill prefix<input type="text" id="g_pre" data-bind="set:gst.invPrefix" value="${esc(g.invPrefix)}"></label></div>
    <div class="muted" style="font-size:12.5px">Format: ${esc(s.numberPrefix)}/26-27/001 (supervision bills: ${esc(s.supPrefix)}/26-27/001, final bills: ${esc(g.invPrefix || 'INV')}/26-27/001, given when a bill is issued). Numbers restart at 001 every April (Indian financial year). Revisions print as -R1.</div>
  ` },
    cats: { title: 'Categories', icon: I.tag, sub: () => `${s.categories.length} categories`, body: () => `
    <label class="f">One per line (dashboard tabs)<textarea id="cats" data-bind="set:categories" data-lines data-re rows="6">${esc(s.categories.join('\n'))}</textarea></label>
    ${s.categories.map(cat => `<label class="f">Default template · ${esc(cat)}<select id="ct_${esc(cat)}" data-bind="cattpl:${esc(cat)}">${s.templates.map(t => `<option value="${t.id}" ${s.categoryTemplate[cat] === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>`).join('')}
  ` },
    deps: { title: 'Line suggestions', icon: I.list, sub: () => `${s.departments.length} departments`, body: descEditor },
    sup: { title: 'On-site supervision', icon: I.cam, sub: () => `Day rate ₹${inr(s.supDayRate)}`, body: () => `
    <label class="f">Day rate ₹<input type="text" inputmode="numeric" id="c_sday" data-bind="set:supDayRate" data-int value="${s.supDayRate}"></label>
    <label class="f">Entry suggestions (one per line)<textarea id="c_sitems" data-bind="set:supItems" data-lines rows="6">${esc(s.supItems.join('\n'))}</textarea></label>
  ` },
    drive: { title: 'Sync & account', icon: I.cloud, sub: () => drive.sync, page: syncPage },
    access: { title: 'Who has access', icon: I.people, sub: () => drive.access, page: accessPage },
    payments: { title: 'Payments from Studio Console', icon: I.receipt, sub: () => drive.payments, page: paymentsPage },
    studio: { title: 'Change studio', icon: I.layout, page: studioPage },
    signin: { title: 'Sign-in setup', icon: I.gear, page: signInPage },
    backup: { title: 'Backups', icon: I.download, sub: () => drive.backup, body: () => `<div class="row"><button class="btn sm" data-act="export">Download backup</button><label class="btn sm" for="importfile">Restore from a file</label><input type="file" id="importfile" accept="application/json,.json" hidden data-act-change="import">
    ${Drive.isConnected() ? `${store.meta.syncMode === 'owner' ? '<button class="btn sm" data-act="backupnow">Back up to Drive now</button>' : ''}<button class="btn sm" data-act="drivebackups">Restore a Drive backup</button>` : ''}
</div>` },
    about: { title: 'About', icon: I.info, sub: () => `v${APP_VERSION}`, body: () => `<div class="muted" style="font-size:13px">VishwaaFX Quote Desk v${APP_VERSION}${isDemo() ? ` · demo${window.VFXQ_COMMIT ? ' · ' + esc(window.VFXQ_COMMIT) : ''}` : ''}</div>${demoTools()}` },
  };
  // pages that need a connection, or the studio account, fall back to Sync & account
  if (!listOnly && ['access', 'payments', 'studio', 'signin'].includes(route.sec) && (!connected || (route.sec === 'access' && store.meta.syncMode !== 'owner'))) route = { ...route, sec: 'drive' };
  if (!listOnly && route.item) { const b = route.sec === 'banks' && s.banks.find(x => x.id === route.item); return b ? bankItem(b) : leaveItem(); }
  const sec = !listOnly && route.sec && SEC[route.sec];
  if (sec) return { title: sec.title, back: true, body: sec.page ? sec.page() : `<section class="card stack">${sec.body()}</section>` };
  const row = k => setRow(`data-act="setsec" data-v="${k}"`, SEC[k].icon, SEC[k].title, esc(SEC[k].sub()));
  const goRow = (r, icon, title, sub) => setRow(`data-act="go" data-r="${r}"`, icon, title, sub);
  const grp = (label, rows) => `<section><div class="eyebrow setgh">${label}</div>${setList(rows)}</section>`;
  const themeBtn = (v, l) => `<button class="${theme === v ? 'on' : ''}" data-act="settheme" data-v="${v}" aria-pressed="${theme === v}">${l}</button>`;
  const body = grp('Studio', row('letterhead') + row('banks') + row('sign') + row('gst'))
    + grp('Quotes and bills', row('numbers') + goRow('templates', I.layout, 'Templates', `${s.templates.length} templates`) + goRow('blocks', I.book, 'Notes library', `${s.blocks.length} blocks · terms, notes, inputs`) + row('cats') + row('deps') + row('sup'))
    + grp('Google Drive', row('drive') + (connected && store.meta.syncMode === 'owner' ? row('access') : '') + (connected ? row('payments') : '') + row('backup'))
    + grp('This device', `<div class="setrow static"><span class="settxt"><b>Appearance</b></span><div class="seg small">${themeBtn('system', `Follow ${dev()}`)}${themeBtn('light', 'Light')}${themeBtn('dark', 'Dark')}</div></div>` + row('about'))
    + (connected ? `<section><div class="card setlist"><button class="setrow danger" data-act="disconnect"><span class="setic">${I.out}</span><span class="settxt"><b>Sign out</b></span></button></div></section>` : '');
  return { title: 'Settings', body, bar: true };
};

const NOTE_PLACES = [['quote', 'Under the quotation table'], ['breakdown', 'Under every breakdown table'], ['end', 'After the last breakdown']];
const NOTE_STYLES = [['numbered', '1. 2. 3.'], ['bullets', '• Bullets'], ['plain', 'Plain lines'], ['bank', 'Bank details box']];
const named = (list, v) => (list.find(x => x[0] === v) || [v, v])[1];
VIEWS.blocks = () => {
  const s = store.settings;
  if (route.item) {
    const b = s.blocks.find(x => x.id === route.item); if (!b) return leaveItem();
    return { title: b.title || 'Note block', back: true, body: `<section class="card stack">
      <label class="f">Block name<input type="text" id="lt_${b.id}" data-bind="lib:${b.id}:title" data-title="Note block" value="${esc(b.title)}" style="font-weight:700"></label>
      <div class="grid2">
        <label class="f">Where on the PDF<select id="lp_${b.id}" data-bind="lib:${b.id}:placement">${NOTE_PLACES.map(([v, l]) => `<option value="${v}" ${b.placement === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="f">Style<select id="ls_${b.id}" data-bind="lib:${b.id}:style" data-re>${NOTE_STYLES.map(([v, l]) => `<option value="${v}" ${b.style === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      ${b.style === 'bank' ? '<div class="muted" style="font-size:13px">Prints the bank details from Settings in a box.</div>' : `
      <label class="f">Heading<input type="text" id="lh_${b.id}" data-bind="lib:${b.id}:heading" value="${esc(b.heading)}"></label>
      <label class="f">One point per line<textarea id="li_${b.id}" data-bind="lib:${b.id}:items" data-lines rows="${Math.min(12, b.items.length + 2)}">${esc(b.items.join('\n'))}</textarea></label>`}
    </section>${delAtEnd('dellib', b.id, 'Delete this block')}` };
  }
  const rows = s.blocks.map(b => setRow(`data-act="setitem" data-v="${b.id}"`, I.book, esc(b.title || 'Note block'), esc(`${named(NOTE_PLACES, b.placement)} · ${named(NOTE_STYLES, b.style)}`))).join('');
  return { title: 'Notes library', sub: 'Used when a quote is created', back: true, body: `${setList(rows)}<button class="btn block" data-act="addlib">${I.plus}New note block</button>` };
};

VIEWS.templates = () => {
  const s = store.settings;
  if (route.item) {
    const t = s.templates.find(x => x.id === route.item); if (!t) return leaveItem();
    return { title: t.name || 'Template', back: true, body: `<section class="card stack">
      <label class="f">Template name<input type="text" id="tn_${t.id}" data-bind="tpl:${t.id}:name" data-title="Template" value="${esc(t.name)}" style="font-weight:700"></label>
      <label class="f">Used for<select id="tk_${t.id}" data-bind="tpl:${t.id}:kind" data-re><option value="quote" ${(t.kind || 'quote') === 'quote' ? 'selected' : ''}>Project quotes</option><option value="supervision" ${t.kind === 'supervision' ? 'selected' : ''}>On-site supervision</option></select></label>
      <div class="grid2">
        <label class="f">Structure<select id="tm_${t.id}" data-bind="tpl:${t.id}:mode"><option value="batches" ${t.mode === 'batches' ? 'selected' : ''}>Initial + additional bills</option><option value="tiers" ${t.mode === 'tiers' ? 'selected' : ''}>Quality options</option></select></label>
        <label class="f">Client label<select id="tc_${t.id}" data-bind="tpl:${t.id}:clientLabel"><option ${t.clientLabel === 'Production' ? 'selected' : ''}>Production</option><option ${t.clientLabel === 'Client' ? 'selected' : ''}>Client</option></select></label>
      </div>
      <label class="f">Signed by<select id="ts_${t.id}" data-bind="tpl:${t.id}:signatoryId">${s.signatories.map(g => `<option value="${g.id}" ${g.id === t.signatoryId ? 'selected' : ''}>${esc(g.name + ' – ' + g.title)}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" id="tsp_${t.id}" data-bind="tpl:${t.id}:singlePage" ${t.singlePage ? 'checked' : ''}> Single page PDF</label>
      <div class="eyebrow">Notes included</div>
      ${s.blocks.map(b => `<label class="check"><input type="checkbox" data-act="tplblk" data-t="${t.id}" data-b="${b.id}" ${t.blockIds.includes(b.id) ? 'checked' : ''}> ${esc(b.title)}</label>`).join('')}
    </section>${delAtEnd('deltpl', t.id, 'Delete this template')}` };
  }
  const rows = s.templates.map(t => {
    const n = t.blockIds.filter(id => s.blocks.some(b => b.id === id)).length;
    return setRow(`data-act="setitem" data-v="${t.id}"`, I.layout, esc(t.name || 'Template'), esc(`${t.kind === 'supervision' ? 'On-site supervision' : 'Project quotes'} · ${t.mode === 'tiers' ? 'Quality options' : 'Initial + additional bills'} · ${n} note${n === 1 ? '' : 's'}`));
  }).join('');
  return { title: 'Templates', back: true, body: `${setList(rows)}<button class="btn block" data-act="addtpl">${I.plus}New template</button>` };
};

/* ================= ACTIONS ================= */
ACT.back = () => {
  if (isSubSetting(route)) return route.up ? history.back() : go({ ...parentOf(route), kind: ui.kind });
  if (route.name === 'invoice' && route.from && store.projects.some(x => x.id === route.from)) { const q = store.projects.find(x => x.id === route.from); ui.kind = kindOf(q); ui.tab = 'quote'; return go({ name: 'project', id: q.id, kind: ui.kind }); }
  const up = { project: 'home', invoice: 'home', new: 'home', group: 'home', settings: 'home' }[route.name] || 'home';
  go({ name: up, kind: ui.kind });
};
ACT.go = el => go({ name: el.dataset.r, kind: ui.kind });
ACT.setsec = el => go({ name: 'settings', sec: el.dataset.v, kind: ui.kind });
ACT.setitem = el => openItem(el.dataset.v);
const openItem = id => go({ ...(route.sec ? { name: route.name, sec: route.sec } : { name: route.name }), item: id, kind: ui.kind });
ACT.settheme = el => { try { localStorage.setItem('vfxq.theme', el.dataset.v); } catch {} applyTheme(); render(); };
ACT.kind = el => { if (route.name === 'home' && ui.kind === el.dataset.v) return window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); ui.kind = el.dataset.v; ui.cat = 'All'; ui.q = ''; ui.status = 'All'; go({ name: 'home', kind: ui.kind }); };
ACT.layout = el => { const p = curP(); p.singlePage = el.dataset.v === 'single'; touchP(p); render(); };
ACT.supadd = el => {
  const p = curP(); const sec = p.sections[0]; const s = store.settings;
  const last = sec.lines.map(l => l.date).filter(Boolean).sort().pop();
  const date = el.dataset.v === 'day' ? (last ? addDays(last, 1) : p.date) : (last || p.date);
  const l = el.dataset.v === 'day' ? newLine(s.supItems[0] || 'VFX Supervision', 'lump', '', '', String(s.supDayRate || ''), date) : newLine('', 'lump', '', '', '', date);
  sec.lines.push(l); touchP(p); render();
  setTimeout(() => document.getElementById(el.dataset.v === 'day' ? 'dt_' + l.id : 'd_' + l.id)?.focus(), 30);
};
ACT.addbank = () => { store.settings.banks.push({ id: uid('bank'), label: 'New account', accName: '', bank: '', accNo: '', ifsc: '', branch: '', mobile: '' }); touchS(); openItem(store.settings.banks.at(-1).id); };
ACT.delbank = el => {
  const s = store.settings; if (s.banks.length < 2) return toast('Keep at least one bank account.');
  const b = s.banks.find(x => x.id === el.dataset.v);
  confirmBox('Remove this account?', `“${b.label}” will no longer print on PDFs. Quotes using it switch to the default account.`, 'Remove', () => {
    s.banks = s.banks.filter(x => x.id !== b.id);
    for (const k in s.defaultBank) if (s.defaultBank[k] === b.id) s.defaultBank[k] = s.banks[0].id;
    touchS(); render();
  });
};
ACT.open = el => { ui.tab = 'quote'; go({ name: 'project', id: el.dataset.id, kind: ui.kind }); };
ACT.cat = el => { ui.cat = el.dataset.v; relist(); };
ACT.tab = el => { closeLine(); ui.tab = el.dataset.v; render(); };
ACT.closesheet = () => closeSheet();
ACT.confirmok = () => { const f = pendingConfirm; pendingConfirm = null; closeSheet(); f && f(); };

ACT.create = () => {
  const d = route.draft;
  if (!d.name.trim()) { toast('Give the project a name first.'); document.getElementById('n_name').focus(); return; }
  let p;
  if (d.from) {
    const src = store.projects.find(x => x.id === d.from);
    p = duplicateProject(src, { name: d.name, client: d.client, category: d.category, date: d.date });
  } else {
    p = createProject(store, { name: d.name, category: d.category || store.settings.categories[0], client: d.client, templateId: d.templateId, date: d.date });
    store.projects.push(p);
  }
  persist(); ui.tab = 'quote';
  go({ name: 'project', id: p.id, kind: ui.kind });
};
function duplicateProject(src, over = {}) {
  const c = clone(src); const date = over.date || todayStr();
  Object.assign(c, { id: uid('prj'), fy: fyOf(date), date, rev: 0, status: 'Draft', revisions: [], sample: false,
    name: over.name || src.name + ' (copy)', createdAt: nowISO(), updatedAt: nowISO(), deleted: false });
  if (over.client !== undefined) c.client = over.client;
  if (over.category) c.category = over.category;
  c.seq = nextSeq(store, c.fy, kindOf(c));
  c.sections.forEach(s => { s.pay = { status: 'Pending', received: '', date: '' }; });
  store.projects.push(c); return c;
}

ACT.mode = el => { const p = curP(); p.mode = el.dataset.v; if (p.mode === 'batches') p.selectedTier = null; touchP(p); render(); };
ACT.addsec = () => {
  const p = curP(); const n = p.sections.length;
  const sec = newSection(p.mode === 'tiers' ? `Option ${n + 1}` : '');
  openState(p); p.sections.push(sec); openBill(p, sec.id);
  touchP(p); render();
  setTimeout(() => document.getElementById('sn_' + sec.id)?.scrollIntoView({ block: 'center' }), 50);
};
ACT.addline = el => {
  closeLine();
  const p = curP(); const sec = secOf(p, el.dataset.s); const l = newLine(); freshLines.add(l.id); sec.lines.push(l); touchP(p); showLine(p, sec, l, 'd_' + l.id);
};
ACT.delline = el => {
  const p = curP(); const sec = secOf(p, el.dataset.s); const n = sec.lines.findIndex(l => l.id === el.dataset.l); const h = stackOf(p.id), before = h.past.at(-1);
  sec.lines = sec.lines.filter(l => l.id !== el.dataset.l); if (ui.page?.line === el.dataset.l) ui.page.line = null; histBox = 0; touchP(p); render();
  const step = h.past.at(-1); // "Undo" on the toast is the same step as the arrow
  if (step && step !== before) toast(`Line ${n + 1} deleted.`, 0, () => { if (curP()?.id === p.id && h.past.at(-1) === step) histStep(-1); });
};
ACT.ltype = el => {
  const p = curP(); const l = secOf(p, el.dataset.s).lines.find(x => x.id === el.dataset.l);
  if ((el.dataset.v === 'lump') !== (l.type === 'lump')) {
    if (l.type === 'rate') { l.amount = lineAmount(l) ? String(lineAmount(l)) : l.amount; l.type = 'lump'; } else l.type = 'rate';
    touchP(p); render();
  }
  putCursor(lineField(l));
};
ACT.usehint = el => {
  const p = curP(); const l = secOf(p, el.dataset.s).lines.find(x => x.id === el.dataset.l);
  const h = rateHistory(store, l.desc, p.category, p.id); if (!h) return;
  l.rate = String(h.rate); touchP(p); const inp = document.getElementById('rate_' + l.id); if (inp) inp.value = l.rate; refresh();
};
ACT.tier = el => { const p = curP(); p.selectedTier = el.dataset.s; touchP(p); refresh(); };

ACT.openbill = el => { openBill(curP(), el.dataset.s); render(); };
ACT.opentot = el => {
  const id = el.dataset.s, keys = byKey && MOUSE.matches; // the fold button goes away: the cursor moves into what it opened
  openState(curP()).tot.add(id); render();
  if (keys) document.getElementById('dm_' + id)?.focus({ preventScroll: true });
};
/* Long press (or right click) on a closed bill opens its menu. The same menu is on the bill once it is tapped open. */
let pressTimer, pressXY, pressed = false;
const closedRow = e => e.target.closest?.('.sec.closed > .sec-h');
function longBill(row) { clearTimeout(pressTimer); if (pressed || readOnly() || !row.isConnected) return; pressed = true; ACT.secmenu(row); }
document.addEventListener('pointerdown', e => {
  clearTimeout(pressTimer); pressed = false; const row = closedRow(e); if (!row) return;
  pressXY = [e.clientX, e.clientY]; pressTimer = setTimeout(() => longBill(row), 550);
});
document.addEventListener('pointermove', e => { if (pressXY && Math.hypot(e.clientX - pressXY[0], e.clientY - pressXY[1]) > 10) clearTimeout(pressTimer); });
['pointerup', 'pointercancel', 'scroll'].forEach(t => document.addEventListener(t, () => clearTimeout(pressTimer), true));
document.addEventListener('contextmenu', e => { const row = closedRow(e); if (row) { e.preventDefault(); longBill(row); } });
/* the tap that ends a long press must not also open the bill or close the menu */
document.addEventListener('click', e => { if (pressed) { pressed = false; e.stopPropagation(); e.preventDefault(); } }, true);

ACT.secmenu = el => {
  const p = curP(); const sid = el.dataset.s; const i = p.sections.findIndex(s => s.id === sid);
  openSheet(`<h2>${esc(secTitle(p, i))}</h2><div class="stack">
    <button class="btn block" data-act="secmove" data-s="${sid}" data-v="-1" ${i === 0 ? 'disabled' : ''}>Move up</button>
    <button class="btn block" data-act="secmove" data-s="${sid}" data-v="1" ${i === p.sections.length - 1 ? 'disabled' : ''}>Move down</button>
    <button class="btn block" data-act="secdup" data-s="${sid}">Duplicate</button>
    <button class="btn block" data-act="copyrates" data-s="${sid}">Copy rates from another quote…</button>
    <button class="btn block danger" data-act="secdel" data-s="${sid}">Delete</button>
    <button class="btn block ghost" data-act="closesheet">Close</button></div>`);
};
ACT.secmove = el => {
  const p = curP(); const i = p.sections.findIndex(s => s.id === el.dataset.s); const j = i + num(el.dataset.v);
  [p.sections[i], p.sections[j]] = [p.sections[j], p.sections[i]]; touchP(p); closeSheet(); render();
};
ACT.secdup = el => {
  const p = curP(); const i = p.sections.findIndex(s => s.id === el.dataset.s); const c = clone(p.sections[i]);
  c.id = uid('sec'); if (c.name) c.name += ' (copy)'; c.lines.forEach(l => l.id = uid('ln')); c.pay = { status: 'Pending', received: '', date: '' };
  p.sections.splice(i + 1, 0, c); openBill(p, c.id); touchP(p); closeSheet(); render();
};
ACT.secdel = el => {
  const p = curP(); const sec = secOf(p, el.dataset.s);
  confirmBox(p.mode === 'tiers' ? 'Delete this option?' : 'Delete this bill?', `“${secTitle(p, p.sections.indexOf(sec))}” and its ${sec.lines.length} lines will be removed.`, 'Delete', () => {
    p.sections = p.sections.filter(s => s.id !== sec.id); if (p.selectedTier === sec.id) p.selectedTier = null; touchP(p); render();
  });
};
ACT.copyrates = el => {
  const p = curP(); const sid = el.dataset.s;
  const others = store.projects.filter(x => !x.deleted && isQuote(x) && x.id !== p.id).sort((a, b) => new Date(b.date) - new Date(a.date));
  openSheet(`<h2>Copy rates from</h2><div class="muted" style="font-size:13px">Lines with the same description get that quote's rate per second.</div>
    <div>${others.map(o => `<div class="list-row" data-act="docopyrates" data-s="${sid}" data-v="${o.id}"><div class="grow"><b>${esc(o.name)}</b><small>${esc(quoteNo(store, o))} · ${esc(o.category)} · ${fmtDate(o.date)}</small></div><span class="chev">›</span></div>`).join('')}</div>
    <button class="btn ghost" data-act="closesheet">Cancel</button>`);
};
ACT.docopyrates = el => {
  const p = curP(); const sec = secOf(p, el.dataset.s); const src = store.projects.find(x => x.id === el.dataset.v);
  const map = new Map(); src.sections.forEach(s => s.lines.forEach(l => { if (l.type === 'rate' && num(l.rate)) map.set(l.desc.trim().toLowerCase(), l.rate); }));
  let n = 0; sec.lines.forEach(l => { const r = map.get(l.desc.trim().toLowerCase()); if (l.type === 'rate' && r) { l.rate = String(r); n++; } });
  histLabel = 'Rates copied'; touchP(p); closeSheet(); render(); toast(n ? `Updated ${n} rate${n > 1 ? 's' : ''} from ${src.name}.` : `No matching lines in ${src.name}.`);
};

ACT.pmenu = () => {
  const p = curP();
  openSheet(`<h2>${esc(p.name)}</h2><div class="stack">
    ${p.groupId && groupMembers(store, p.groupId).length > 1
      ? `<button class="btn block" data-act="ungroup">Remove from project “${esc(groupName(store, p.groupId))}”</button>`
      : `<button class="btn block" data-act="groupmenu">Group with another quote (same project)</button>`}
    <button class="btn block" data-act="dup">Duplicate as a new quote</button>
    <button class="btn block" data-act="newrev">Start revision R${p.rev + 1}</button>
    <button class="btn block danger" data-act="delp">Delete quote</button>
    <button class="btn block ghost" data-act="closesheet">Close</button></div>`);
};
ACT.groupmenu = () => {
  const p = curP();
  const others = store.projects.filter(x => !x.deleted && x.id !== p.id && kindOf(x) === kindOf(p)).sort(SORTS.updated[1]);
  openSheet(`<h2>Group “${esc(p.name)}” with…</h2>
    <div class="muted" style="font-size:12.5px">Pick the quote for the same project. Both keep their own numbers, PDFs and payments; the dashboard shows them as one project with a combined total.</div>
    <input type="search" id="gq" placeholder="Search quotes" data-act-input="gsearch" aria-label="Search quotes">
    <div id="glist" class="stack" style="max-height:50vh;overflow:auto;gap:0">${groupPickRows(others)}</div>
    <button class="btn ghost" data-act="closesheet">Cancel</button>`);
};
function groupPickRows(list) {
  return list.map(x => `<div class="list-row" data-act="groupwith" data-id="${x.id}"><div class="grow"><b>${esc(x.groupId && groupMembers(store, x.groupId).length > 1 ? groupName(store, x.groupId) + ' · ' : '')}${esc(x.name)}</b>
    <small>${esc(quoteNo(store, x))} · ${esc(x.client || '—')} · ${rs(projectValue(x))}</small></div><span class="chev">›</span></div>`).join('') || '<div class="muted">No other quotes.</div>';
}
document.addEventListener('input', e => {
  if (e.target.dataset?.actInput !== 'gsearch') return;
  const p = curP(); const q = e.target.value.trim().toLowerCase();
  const others = store.projects.filter(x => !x.deleted && x.id !== p.id && kindOf(x) === kindOf(p) && (!q || (x.name + ' ' + x.client + ' ' + quoteNo(store, x)).toLowerCase().includes(q))).sort(SORTS.updated[1]);
  const box = document.getElementById('glist'); if (box) { box.innerHTML = groupPickRows(others); prepKeys(box); }
});
ACT.groupwith = el => {
  const p = curP(); const t = store.projects.find(x => x.id === el.dataset.id); if (!p || !t) return;
  const gid = t.groupId && groupMembers(store, t.groupId).length ? t.groupId : t.id;
  oneStep([p, ...store.projects.filter(x => !x.deleted && x.id !== p.id && isQuote(x))], 'Project group', () => {
  if (t.groupId !== gid) { t.groupId = gid; touchP(t); }
  // a quote that led its own group brings its group along
  const old = p.groupId; store.projects.filter(x => !x.deleted && old && x.groupId === old).forEach(x => { x.groupId = gid; touchP(x); });
  p.groupId = gid;
  if (!String(p.studioId || '').trim() && t.studioId) p.studioId = t.studioId;
  touchP(p);
  });
  closeSheet(); render(); toast(`Grouped under “${groupName(store, gid)}”.`);
};
ACT.ungroup = () => {
  const p = curP(); const gid = p.groupId; const name = groupName(store, gid);
  oneStep([p, ...store.projects.filter(x => !x.deleted && x.id !== p.id && isQuote(x))], 'Project group', () => {
    p.groupId = null; touchP(p);
    const rest = groupMembers(store, gid); if (rest.length === 1) { rest[0].groupId = null; touchP(rest[0]); }
  });
  closeSheet(); render(); toast(`Removed from “${name}”.`);
};
ACT.dup = () => { const c = duplicateProject(curP()); persist(); closeSheet(); toast(`Created ${quoteNo(store, c)}.`); go({ name: 'project', id: c.id, kind: ui.kind }); };
ACT.delp = () => {
  const p = curP();
  confirmBox('Delete this quote?', `${quoteNo(store, p)} · ${p.name} will be removed from every device. The PDFs already in Drive stay there.`, 'Delete', () => {
    p.deleted = true; touchP(p); go({ name: 'home', kind: ui.kind }); toast('Deleted.');
  });
};
ACT.newrev = () => {
  const p = curP();
  confirmBox(`Start revision R${p.rev + 1}?`, `The current version (${quoteNo(store, p)}) is saved as it is. You then edit R${p.rev + 1}.`, 'Start revision', () => {
    p.revisions = p.revisions || [];
    p.revisions.push({ rev: p.rev, savedAt: nowISO(), total: projectValue(p), data: clone({ name: p.name, client: p.client, date: p.date, validDays: p.validDays, sections: p.sections, blocks: p.blocks, pdf: p.pdf, singlePage: p.singlePage, signatoryId: p.signatoryId, mode: p.mode, selectedTier: p.selectedTier }) });
    p.rev++; p.date = todayStr(); p.status = 'Draft'; noStep(p); touchP(p); render(); toast(`Now editing ${quoteNo(store, p)}.`);
  }, false);
};
ACT.restorerev = el => {
  const p = curP(); const r = p.revisions.find(x => x.rev === num(el.dataset.v));
  confirmBox(`Restore R${r.rev}?`, 'The current lines and notes are replaced with that version. The quote number stays the same.', 'Restore', () => {
    Object.assign(p, clone(r.data)); noStep(p); touchP(p); closeSheet(); render(); toast(`${revName(r.rev)} restored into ${quoteNo(store, p)}.`);
  });
};

ACT.applytpl = () => {
  const p = curP(); const s = store.settings; const t = s.templates.find(x => x.id === p.templateId);
  confirmBox('Reset notes from template?', `Notes on this quote are replaced with the ones in “${t.name}”.`, 'Reset notes', () => {
    p.blocks = t.blockIds.map(id => s.blocks.find(b => b.id === id)).filter(Boolean).map(b => ({ ...clone(b), libId: b.id, id: uid('pb') }));
    p.signatoryId = t.signatoryId; p.clientLabel = t.clientLabel; if (kindOf(p) === 'quote') p.singlePage = !!t.singlePage; histLabel = 'Notes reset from template'; touchP(p); render();
  });
};
ACT.addblk = () => {
  const p = curP(); const id = document.getElementById('addblk').value; const b = store.settings.blocks.find(x => x.id === id);
  p.blocks.push({ ...clone(b), libId: b.id, id: uid('pb') }); touchP(p); render();
};
ACT.blkmenu = el => {
  const p = curP(); const b = p.blocks.find(x => x.id === el.dataset.b); const i = p.blocks.indexOf(b);
  const place = [['quote', 'Under the quotation table'], ['breakdown', 'Under every breakdown table'], ['end', 'After the last breakdown']];
  openSheet(`<h2>${esc(b.title)}</h2><div class="stack">
    <label class="f">Where on the PDF<select id="bp_${b.id}" data-bind="blk:${b.id}:placement" data-re>${place.map(([v, l]) => `<option value="${v}" ${b.placement === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <button class="btn block" data-act="blkmove" data-b="${b.id}" data-v="-1" ${i === 0 ? 'disabled' : ''}>Move up</button>
    <button class="btn block" data-act="blkmove" data-b="${b.id}" data-v="1" ${i === p.blocks.length - 1 ? 'disabled' : ''}>Move down</button>
    ${b.libId && b.style !== 'bank' ? `<button class="btn block" data-act="blksave" data-b="${b.id}">Save to library (future quotes)</button>` : ''}
    <button class="btn block danger" data-act="blkdel" data-b="${b.id}">Remove from this quote</button>
    <button class="btn block ghost" data-act="closesheet">Done</button></div>`);
};
ACT.blkmove = el => { const p = curP(); const i = p.blocks.findIndex(b => b.id === el.dataset.b); const j = i + num(el.dataset.v); [p.blocks[i], p.blocks[j]] = [p.blocks[j], p.blocks[i]]; touchP(p); closeSheet(); render(); };
ACT.blkdel = el => { const p = curP(); p.blocks = p.blocks.filter(b => b.id !== el.dataset.b); touchP(p); closeSheet(); render(); };
ACT.blksave = el => {
  const p = curP(); const b = p.blocks.find(x => x.id === el.dataset.b); const lib = store.settings.blocks.find(x => x.id === b.libId);
  if (lib) { Object.assign(lib, { heading: b.heading, items: clone(b.items), placement: b.placement }); touchS(); closeSheet(); toast(`“${lib.title}” updated for future quotes.`); }
};

/* settings actions */
ACT.lockauth = () => {
  if (IN_ARTIFACT) return toast('Sign-in works in the installed app.');
  try { Drive.authorize(); } catch (e) { toast(e.message, 4000); }
};
ACT.connect = () => {
  const id = document.getElementById('cid').value.trim();
  if (!/\.apps\.googleusercontent\.com$/.test(id)) { toast('Paste the Client ID ending in .apps.googleusercontent.com'); return; }
  if (IN_ARTIFACT) { toast('Drive connects in the installed app at your own address.'); return; }
  Drive.setClientId(id); try { sessionStorage.setItem('vfxq.route', JSON.stringify(route)); } catch {} Drive.authorize();
};

/* ---------- connect another studio (v1.11.0) ---------- */
let pendingStudio = null;
ACT.locksetup = () => { lockSetup = !lockSetup; render(); };
ACT.lockcid = () => {
  const id = (document.getElementById('cid')?.value || '').trim();
  if (!/\.apps\.googleusercontent\.com$/.test(id)) { toast('Paste the Client ID ending in .apps.googleusercontent.com'); return; }
  Drive.setClientId(id); toast('Client ID saved on this device. Now sign in.'); render();
};
ACT.lockcidreset = () => { Drive.setClientId(''); toast('Using the built-in Client ID.'); render(); };
ACT.studiopaste = () => openSheet(`<h2>Connect another studio</h2>
  <p class="muted" style="margin:0">Paste the Google Drive folder link you were given. Nothing changes until you confirm.</p>
  <label class="f">Folder link<input type="text" id="slink" placeholder="https://drive.google.com/drive/folders/…" autocomplete="off"></label>
  <div id="sresult"></div>
  <div class="acts"><button class="btn" data-act="closesheet">Cancel</button><button class="btn primary" data-act="studiocheck">Check</button></div>`);
ACT.studiocheck = async () => {
  const box = document.getElementById('sresult'); if (!box) return;
  box.innerHTML = '<div class="muted">Checking…</div>';
  try {
    const c = await Drive.checkLink(document.getElementById('slink').value);
    pendingStudio = c;
    const role = { owner: 'the owner', editor: 'Editor', view: 'View only' }[c.role];
    box.innerHTML = `<div class="okbox">Folder <b>${esc(c.name)}</b>, owned by <b>${esc(c.ownerEmail)}</b>. You are <b>${role}</b>. It holds <b>${c.quotes} quote${c.quotes === 1 ? '' : 's'}</b>.</div>
      <div class="muted" style="font-size:12.5px;margin-top:8px">This ${dev()} will sync, then clear its quotes and load <b>${esc(c.name)}</b>. The current studio stays in its Drive.</div>
      <div class="acts"><button class="btn" data-act="closesheet">Cancel</button><button class="btn primary" data-act="studioswitch">Switch</button></div>`;
    const a = document.querySelector('#sheet .acts'); if (a && a !== box.querySelector('.acts')) a.remove();
  } catch (e) { pendingStudio = null; box.innerHTML = `<div class="warnbox">${esc(e.message)}</div>`; }
};
async function runSwitch(fn, done) {
  closeSheet(); toast('Switching studio…', 6000); setSync('busy'); syncing = true;
  try {
    store = await fn(); setSync('ok'); studioErr = false; lockMsg = '';
    route = { name: 'home', kind: 'quote' };
    if (applyGate()) toast(done, 3500);
    render(true);
  } catch (e) { setSync('err'); toast(e.message, 5000); render(); }
  finally { syncing = false; }
}
ACT.studioswitch = () => { const c = pendingStudio; if (!c) return; pendingStudio = null; runSwitch(() => Drive.switchStudio(store, c), 'Switched to ' + c.name + '.'); };
ACT.studiomine = () => {
  const who = Drive.user()?.email || store.meta.syncAccount || 'this account';
  confirmBox('Use my own Drive?', `Start a new, empty studio in ${who}'s Drive? Its quotes start empty; nothing is copied. ${isDemo() ? 'It is marked as a demo studio.' : 'To come back, tap Back to the default studio.'}`, 'Start empty studio', () => runSwitch(() => Drive.startStudio(store), 'New studio ready.'), false);
};
ACT.studioback = () => isDemo() ? toast('The demo has no default studio.') : confirmBox('Back to the default studio?', `This ${dev()} will sync, then clear its quotes and load the VishwaaFX studio. The other studio stays in its Drive.`, 'Switch back', () => runSwitch(() => Drive.switchStudio(store, null), 'Back to the VishwaaFX studio.'), false);
ACT.studiocopy = async () => {
  const id = Drive.studioFolderId(); if (!id) return;
  const url = 'https://drive.google.com/drive/folders/' + id;
  try { await navigator.clipboard.writeText(url); toast('Studio link copied. Send it to the people you add.'); } catch { openSheet(`<h2>Studio link</h2><div class="codebox">${esc(url)}</div><div class="acts"><button class="btn" data-act="closesheet">Close</button></div>`); }
};
ACT.paymode = async el => {
  try { await Drive.setPayments(store, el.dataset.v, ''); touchS(); saveLocal(store); render(); runSync(); } catch (e) { toast(e.message, 3500); }
};
ACT.paysave = async () => {
  try { await Drive.setPayments(store, 'link', document.getElementById('paylink')?.value || ''); touchS(); saveLocal(store); render(); runSync(); } catch (e) { toast(e.message, 3500); }
};
ACT.reauth = () => Drive.authorize();
ACT.disconnect = () => confirmBox('Sign out?', 'The app locks on this device until an allowed Google account signs in again. Quotes stay in Drive.', 'Sign out', () => { Drive.disconnect(); gateClear(); setSync('local'); render(); });
ACT.syncnow = () => runSync(true);
ACT.syncpill = () => {
  if (syncState === 'off') { if (Drive.clientId()) Drive.authorize(); else go({ name: 'settings' }); }
  else if (Drive.isConnected()) runSync(true); else go({ name: 'settings' });
};
ACT.addsig = () => { store.settings.signatories.push({ id: uid('sig'), name: '', title: '', phone: '' }); touchS(); render(); };
ACT.delsig = el => { const s = store.settings; if (s.signatories.length < 2) return toast('Keep at least one signatory.'); s.signatories = s.signatories.filter(g => g.id !== el.dataset.v); touchS(); render(); };
ACT.resetlogo = () => { store.settings.logo = null; store.settings.logoMono = null; touchS(); render(); };
ACT.addlib = () => { store.settings.blocks.push({ id: uid('blk'), title: 'New note block', heading: 'Notes', style: 'plain', placement: 'quote', items: [] }); touchS(); openItem(store.settings.blocks.at(-1).id); };
ACT.dellib = el => {
  const s = store.settings; const b = s.blocks.find(x => x.id === el.dataset.v);
  confirmBox('Delete this block?', `“${b.title}” is removed from the library and templates. Quotes that already use it keep their copy.`, 'Delete', () => {
    s.blocks = s.blocks.filter(x => x.id !== b.id); s.templates.forEach(t => t.blockIds = t.blockIds.filter(i => i !== b.id)); touchS(); render();
  });
};
ACT.addtpl = () => { const s = store.settings; s.templates.push({ id: uid('tpl'), kind: ui.kind, name: 'New template', mode: 'batches', clientLabel: 'Production', singlePage: false, signatoryId: s.signatories[0]?.id || '', blockIds: [] }); touchS(); openItem(s.templates.at(-1).id); };
ACT.deltpl = el => {
  const s = store.settings; if (s.templates.length < 2) return toast('Keep at least one template.');
  const t = s.templates.find(x => x.id === el.dataset.v);
  confirmBox('Delete this template?', `“${t.name}” will no longer be offered for new quotes.`, 'Delete', () => {
    s.templates = s.templates.filter(x => x.id !== t.id);
    for (const k in s.categoryTemplate) if (s.categoryTemplate[k] === t.id) s.categoryTemplate[k] = s.templates[0].id;
    touchS(); render();
  });
};
ACT.tplblk = el => {
  const t = store.settings.templates.find(x => x.id === el.dataset.t); const id = el.dataset.b;
  const order = store.settings.blocks.map(b => b.id);
  t.blockIds = el.checked ? order.filter(i => i === id || t.blockIds.includes(i)) : t.blockIds.filter(i => i !== id);
  touchS();
};

ACT.export = () => {
  const blob = new Blob([JSON.stringify({ ...store, meta: undefined }, null, 1)], { type: 'application/json' });
  downloadBlob(blob, `vishwaafx_quotes_backup_${todayStr()}.json`);
};

document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.actChange === 'theme') { try { localStorage.setItem('vfxq.theme', el.value); } catch {} applyTheme(); }
  if (el.dataset.actChange === 'logo' && el.files[0]) {
    store.settings.logo = await shrinkImage(el.files[0], 1200); store.settings.logoMono = await shrinkImage(el.files[0], 1200, true); touchS(); render(); toast('Logo updated.');
  }
  if (el.dataset.actChange === 'import' && el.files[0]) {
    try {
      const data = JSON.parse(await el.files[0].text());
      if (!data.projects || !data.settings) throw new Error('Not a Quote Desk backup');
      askRestore(data, el.files[0].name); el.value = '';
    } catch (err) { toast('Could not read that file: ' + err.message); }
  }
});
/* ---------- demo samples (card T27) ---------- */
function demoPut(fresh) {
  store.projects.push(...fresh); saveLocal(store); render(); runSync();
}
ACT.demoload = () => {
  if (!isDemo() || !window.demoSeed) return;
  if (demoSamples().length) { toast('Sample quotes are already loaded.'); return; }
  const fresh = window.demoSeed(store); demoPut(fresh);
  toast(`Loaded ${fresh.filter(isQuote).length} sample quotes and ${fresh.length - fresh.filter(isQuote).length} final bills.`, 3500);
};
ACT.demostart = () => {
  if (!isDemo() || !window.demoSeed) return;
  confirmBox('Start again?', 'The sample quotes are removed and a fresh set is loaded. Quotes you made yourself stay.', 'Start again', () => {
    const now = nowISO();
    store.projects.forEach(p => { if (p.demoSeed && !p.deleted) { p.deleted = true; p.updatedAt = now; } });
    const fresh = window.demoSeed(store); demoPut(fresh);
    toast('Fresh sample quotes loaded.', 3000);
  }, false);
};
/* ---------- restore ---------- */
let pendingRestore = null;
function askRestore(data, label) {
  pendingRestore = data;
  const live = data.projects.filter(p => !p.deleted);
  const saved = data.savedAt ? new Date(data.savedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  openSheet(`<h2>Restore this backup?</h2>
    <div class="muted" style="font-size:13px">${esc(label)}${saved ? ' · saved ' + saved : ''} · ${live.length} quotes and bills</div>
    <div class="stack">
      <button class="btn primary block" data-act="restore" data-v="replace">Replace everything with this backup</button>
      <div class="muted" style="font-size:12px;margin-top:-4px">Every device and account switches to exactly this data. Quotes added after the backup are removed.</div>
      <button class="btn block" data-act="restore" data-v="add">Only add quotes that are missing</button>
      <button class="btn block ghost" data-act="closesheet">Cancel</button></div>`);
}
ACT.restore = el => {
  const data = pendingRestore; if (!data) return; pendingRestore = null; closeSheet();
  if (studioMismatch(store.settings, data.settings)) { toast('These quotes belong to another studio. Nothing was restored.', 4500); return; } // v1.11.0
  const now = nowISO();
  if (el.dataset.v === 'replace') {
    const keep = new Set(data.projects.map(p => p.id));
    const restored = clone(data.projects).map(p => normalizeProject({ ...p, updatedAt: now }));
    const removed = store.projects.filter(p => !keep.has(p.id)).map(p => ({ ...p, deleted: true, updatedAt: now }));
    store = { schema: 1, settings: { ...defaultSettings(), ...clone(data.settings), updatedAt: now }, projects: [...restored, ...removed], meta: store.meta };
    toast(`Restored · ${restored.filter(p => !p.deleted).length} quotes. Syncing to every device…`, 3500);
  } else {
    const have = new Set(store.projects.map(p => p.id));
    const added = clone(data.projects).filter(p => !have.has(p.id) && !p.deleted).map(p => normalizeProject({ ...p, updatedAt: now }));
    store.projects.push(...added);
    toast(added.length ? `Added ${added.length} missing quote${added.length > 1 ? 's' : ''}.` : 'Nothing was missing.');
  }
  forget(); saveLocal(store); render(); runSync(); // a restore is never undoable
};
function backupLabel(n) {
  const m = n.match(/^v(\d+)_(\d{4}-\d{2}-\d{2})_(\d{2})(\d{2})_(auto|manual)/);
  if (m) return `Version ${+m[1]} · ${fmtDate(m[2])} ${m[3]}:${m[4]} · ${m[5] === 'auto' ? 'automatic' : 'manual'}`;
  return n.replace(/\.json$/, '');
}
ACT.drivebackups = async () => {
  if (!Drive.token()) return toast('Reconnect Google Drive first.');
  openSheet(`<h2>Drive backups</h2><div class="muted">Loading…</div>`);
  try {
    const files = await Drive.listBackups();
    openSheet(`<h2>Drive backups</h2><div class="muted" style="font-size:12.5px">Folder “${Drive.BACKUP_FOLDER}” in Drive. A new version is saved every day at 9 PM, and whenever you tap Back up now.</div>
      <div>${files.length ? files.map(f => `<div class="list-row" data-act="pickbackup" data-v="${f.id}" data-n="${esc(f.name)}"><div class="grow"><b>${esc(backupLabel(f.name))}</b><small>Saved ${new Date(f.modifiedTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></div><span class="chev">›</span></div>`).join('') : '<div class="muted">No backups yet.</div>'}</div>
      <button class="btn ghost" data-act="closesheet">Close</button>`);
  } catch (e) { openSheet(`<h2>Drive backups</h2><div class="warnbox">${esc(e.message)}</div><button class="btn ghost" data-act="closesheet">Close</button>`); }
};
ACT.backupnow = async () => {
  if (!Drive.token()) return toast('Reconnect Google Drive first.');
  try { toast('Backing up…'); const name = await Drive.backupNow(store); toast(`Saved ${name} in “${Drive.BACKUP_FOLDER}”.`, 4000); }
  catch (e) { toast('Backup failed: ' + e.message, 4000); }
};
ACT.pickbackup = async el => {
  try { const data = await Drive.readFile(el.dataset.v); if (!data.projects) throw new Error('Not a Quote Desk backup'); askRestore(data, el.dataset.n); }
  catch (e) { toast('Could not open that backup: ' + e.message, 4000); }
};
const ROLE_LABEL = { owner: 'Owner', writer: 'Editor', reader: 'View only', commenter: 'View only' };
ACT.share = async () => {
  const email = document.getElementById('sharemail').value.trim().toLowerCase();
  const role = document.getElementById('sharerole')?.value || 'writer';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast('Enter a valid email address.');
  if (!Drive.token()) return toast('Reconnect Google Drive first.');
  try {
    toast('Adding…');
    await Drive.grant(email, role);
    document.getElementById('sharemail').value = '';
    toast(`${email} added as ${ROLE_LABEL[role]}. Open the app with that account and tap Sync now.`, 4500); showShared();
  } catch (e) { toast('Could not add: ' + e.message, 4500); }
};
ACT.unshare = el => {
  const email = el.dataset.v;
  confirmBox(`Remove ${email}?`, `This account loses access to the “${Drive.FOLDER}” folder and the “${Drive.BACKUP_FOLDER}” folder. Quotes already on its phone stay there but stop syncing.`, 'Remove', async () => {
    try { toast('Removing…'); await Drive.revoke(email); toast(`${email} removed from both folders.`, 3500); showShared(); }
    catch (e) { toast('Could not remove: ' + e.message, 4500); }
  });
};
ACT.movedata = () => confirmBox('Move studio data to this account?',
  'Make sure the old account has done “Back up to Drive now” and has shared its studio data with this account. The quotes, backups and PDFs are copied here; the old folder is kept as an archive.',
  'Move now', async () => {
    if (syncing) return toast('A sync is running. Try again in a moment.');
    syncing = true; setSync('busy');
    try {
      const { store: merged, report: r } = await Drive.moveHere(store, m => toast(m, 8000));
      store = merged; saveLocal(store); setSync('ok'); render();
      openSheet(`<h2>${r.renamed ? 'Move complete' : 'Move almost complete'}</h2><div class="stack">
        <div class="${r.renamed ? 'okbox' : 'warnbox'}">${r.quotes} quotes are now in this account.<br>${r.copied} files copied${r.already ? `, ${r.already} already here` : ''} (backups and PDFs) from ${esc(r.from)}.
        ${r.failed.length ? `<br><b>${r.failed.length} could not be copied:</b> ${esc(r.failed.slice(0, 5).join(', '))}${r.failed.length > 5 ? '…' : ''}. Tap “Finish the move” in Settings to try again.` : ''}</div>
        <div class="muted" style="font-size:13px">Next: add the other accounts in Settings → Who has access, then tap Sync now on the other phones.</div>
        <button class="btn primary" data-act="closesheet">Done</button></div>`);
    } catch (e) { setSync('err'); toast('Move failed: ' + e.message, 6000); }
    finally { syncing = false; }
    scheduleSync(500);
  }, false);
async function showShared() {
  const el = document.getElementById('accesslist'); if (!el || !Drive.token()) return;
  try {
    const l = await Drive.access();
    ui.access = { key: accessKey(), n: l.length };
    const label = p => p.type === 'anyone' ? 'Anyone with the link' : p.type === 'domain' ? 'Everyone in a domain' : p.email;
    el.innerHTML = l.map(p => `<div class="list-row" style="cursor:default"><div class="grow"><b style="word-break:break-all">${esc(label(p))}</b>
      <small>${ROLE_LABEL[p.role] || esc(p.role)}${p.partial && p.role !== 'owner' ? ` · only on the ${p.roles.studio ? 'studio' : 'backups'} folder` : ''}</small></div>
      ${p.role === 'owner' ? '' : `<button class="btn danger sm" data-act="unshare" data-v="${esc(p.email)}">Remove</button>`}</div>`).join('')
      + (l.length <= 1 ? '<div class="muted" style="font-size:13px">Not shared with anyone yet.</div>' : '');
  } catch (e) { el.innerHTML = `<div class="warnbox" style="font-size:13px">Could not read the access list: ${esc(e.message)}</div>`; }
}
function shrinkImage(file, maxW, grey = false) {
  return new Promise((res, rej) => {
    const img = new Image(); img.onload = () => {
      const sc = Math.min(1, maxW / img.width); const c = document.createElement('canvas');
      c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      const g = c.getContext('2d'); if (grey) g.filter = 'grayscale(1)'; g.drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/png'));
    }; img.onerror = rej; img.src = URL.createObjectURL(file);
  });
}
function downloadBlob(blob, name) {
  if (IN_ARTIFACT) { toast('Downloads work in the installed app.'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

/* ================= PDF preview & export ================= */
let lastPdf = null;
ACT.pdf = async el => {
  if (ui.page?.line) { closeLine(); render(); } // an empty new line does not go to the PDF
  const cur = curP(); const want = el?.dataset?.rev;
  const ver = want !== undefined ? versionsOf(cur).find(v => v.rev === num(want)) : null;
  const p = ver ? ver.p : cur; closeSheet();
  const v = document.createElement('div'); v.className = 'viewer'; v.id = 'viewer';
  v.innerHTML = `<header><button class="iconbtn" data-act="closeviewer" aria-label="Close">${I.x}</button>
      <div style="flex:1;min-width:0"><b>${esc(quoteNo(store, p))}</b><div class="muted" style="font-size:12px">${esc(p.name)}</div></div>
      <button class="chip on" id="allpages" data-act="allpages">All pages</button></header>
    <div class="pages"><div class="muted" style="color:#cfd8d4;padding:40px">Building PDF…</div></div>
    <footer><div class="pagesel" id="pagesel">Exporting all pages</div>
      <button class="btn primary" data-act="sharepdf">Share / Download</button>
      <button class="btn" data-act="drivepdf" ${Drive.isConnected() ? '' : 'disabled'}>Save to Drive</button></footer>`;
  document.body.appendChild(v);
  try {
    const bytes = await QuotePDF.build(store, p);
    lastPdf = { p, bytes, name: QuotePDF.fileName(store, p), folder: QuotePDF.folderName(store, p), n: 0, current: !ver || ver.current };
    lastPdf.n = await renderPages(bytes, v.querySelector('.pages'));
    updatePageSel();
  } catch (err) {
    console.error(err); v.querySelector('.pages').innerHTML = `<div class="warnbox">The PDF could not be built: ${esc(err.message)}</div>`;
  }
};
ACT.closeviewer = () => document.getElementById('viewer')?.remove();
async function renderPages(bytes, host) {
  const pdfjs = await import(new URL('vendor/pdfjs/pdf.min.mjs', document.baseURI).href);
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.mjs', document.baseURI).href;
  const doc = await pdfjs.getDocument({ data: bytes.slice(0), standardFontDataUrl: new URL('vendor/pdfjs/standard_fonts/', location.href).href }).promise;
  host.innerHTML = '';
  const scale = Math.min(2.2, (Math.min(host.clientWidth - 28, 760) / 595) * (window.devicePixelRatio || 1));
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i); const vp = page.getViewport({ scale });
    const fig = document.createElement('figure'); fig.className = 'pg';
    fig.innerHTML = `<label class="pgsel"><input type="checkbox" checked data-pg="${i - 1}" aria-label="Include page ${i}"> Page ${i}</label>`;
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; fig.appendChild(c); host.appendChild(fig);
    await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
  }
  return doc.numPages;
}
function selectedPages() { return [...document.querySelectorAll('#viewer [data-pg]')].filter(x => x.checked).map(x => num(x.dataset.pg)); }
function updatePageSel() {
  const sel = selectedPages(); const all = sel.length === lastPdf?.n;
  document.querySelectorAll('#viewer figure.pg').forEach(f => f.classList.toggle('off', !f.querySelector('input').checked));
  const lbl = document.getElementById('pagesel'); if (lbl) lbl.textContent = all ? `Exporting all ${sel.length} pages` : sel.length ? `Exporting page${sel.length > 1 ? 's' : ''} ${sel.map(i => i + 1).join(', ')} of ${lastPdf.n}` : 'Tick at least one page';
  document.getElementById('allpages')?.classList.toggle('on', all);
}
document.addEventListener('change', e => { if (e.target.matches('#viewer [data-pg]')) updatePageSel(); });
ACT.allpages = () => {
  const boxes = [...document.querySelectorAll('#viewer [data-pg]')]; const all = boxes.every(b => b.checked);
  boxes.forEach(b => b.checked = !all); updatePageSel();
};
/* doc: the lastPdf taken at the tap. Another PDF may be opened before a build or upload ends (v1.12.8). */
async function exportBytes(doc) {
  const sel = selectedPages();
  if (!sel.length) { toast('Tick at least one page to export.'); return null; }
  if (sel.length === doc.n) return { bytes: doc.bytes, name: doc.name };
  const bytes = doc.build ? await doc.build({ pages: sel }) : await QuotePDF.build(store, doc.p, { pages: sel });
  return { bytes, name: doc.name.replace(/\.pdf$/, ` (page${sel.length > 1 ? 's' : ''} ${sel.map(i => i + 1).join('-')}).pdf`) };
}
ACT.sharepdf = async () => {
  const doc = lastPdf; if (!doc) return;
  const out = await exportBytes(doc); if (!out) return;
  const file = new File([out.bytes], out.name, { type: 'application/pdf' });
  if (Drive.isConnected() && Drive.token()) saveToDrive(doc, out, true);
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: out.name }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  downloadBlob(file, out.name);
};
ACT.drivepdf = async () => { const doc = lastPdf; if (!doc) return; const out = await exportBytes(doc); if (out) saveToDrive(doc, out, false); };
async function saveToDrive(doc, out, quiet) {
  if (doc.draft) return; // a Draft final bill PDF is for checking only, never saved to Drive
  if (!Drive.token()) { toast('Drive needs reconnecting. Tap the sync button at the top.'); return; }
  try {
    if (!quiet) toast('Saving to Drive…');
    const r = await Drive.savePdf(out.name, doc.folder, out.bytes);
    const real = store.projects.find(x => x.id === doc.p.id);
    if (real && doc.current && r?.id) { real.lastPdf = { id: r.id, name: out.name, at: nowISO() }; touchP(real); } // PDF link for Studio Console
    toast(`Saved to Drive › ${Drive.FOLDER} › PDF › ${doc.folder}`, 3500);
  } catch (e) { toast('Drive save failed: ' + e.message, 4000); }
}



/* ================= FINAL BILLS (v1.8.0, checkpoint 2: screens) ================= */
const rateHalf = p => String(+(num(p.gstRate) / 2).toFixed(2));
const invMeta = inv => inv.status === 'Draft' ? 'Draft' : invoiceNo(store, inv);
const invsOf = q => store.projects.filter(x => !x.deleted && kindOf(x) === 'invoice' && x.quoteId === q.id).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
/* small tag on a quote bill row: which final bill has it */
function billedTag(st, inv) {
  if (!inv) return '';
  return ` <span class="tag">${inv.status === 'Draft' ? 'in draft bill' : 'billed · ' + esc(invoiceNo(st, inv))}</span>`;
}
function invoiceList() {
  const q = ui.q.trim().toLowerCase();
  const list = store.projects.filter(p => !p.deleted && kindOf(p) === 'invoice'
    && (!q || (p.name + ' ' + p.client + ' ' + (p.buyer?.name || '') + ' ' + invMeta(p) + ' ' + p.quoteNo).toLowerCase().includes(q)))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt).localeCompare(String(a.createdAt)));
  return list.length ? rowsCard(list.map(p => listRow({ act: 'openinv', id: p.id, name: p.name, amount: p.totals?.grand, client: p.client,
      fix: esc(invMeta(p)), pills: `<span class="pill ${p.status}">${p.status}</span>` })))
    : `<div class="card empty"><b>${ui.q ? 'No matching bills' : 'No final bills yet'}</b>${ui.q ? 'Try another search.' : 'Open an approved quote and tap “Make final bill”.'}</div>`;
}
VIEWS.invoices = () => {
  const live = store.projects.filter(p => !p.deleted && kindOf(p) === 'invoice'), fy = fyOf(todayStr());
  const issued = live.filter(p => p.status === 'Issued' && p.fy === fy);
  const body = `<section class="band"><div><div class="eyebrow">Issued this year · incl. GST</div><div class="band-total money">${rs(issued.reduce((a, p) => a + num(p.totals.grand), 0))}</div></div>
      <div class="stats"><div class="stat"><b>${issued.length}</b><span>Issued</span></div><div class="stat"><b>${live.filter(p => p.status === 'Draft').length}</b><span>Drafts</span></div><div class="stat"><b>${live.filter(p => p.status === 'Cancelled').length}</b><span>Cancelled</span></div></div></section>
    <div class="search"><input type="search" id="q" placeholder="Search number, project, client or quote no." value="${esc(ui.q)}" data-act-input="search" aria-label="Search"></div>
    <div class="plist" id="plist">${invoiceList()}</div>`;
  return { title: KIND.invoice.name, sub: 'VishwaaFX', body, bar: true };
};

/* "Final bills" card at the end of a quote's first tab */
function finalBillsCard(p) {
  const invs = invsOf(p), can = canMakeInvoice(p);
  const changed = invs.filter(i => i.status === 'Issued').flatMap(i => i.items.filter(it => { const sec = p.sections.find(x => x.id === it.billId); return sec && secNet(sec) !== it.amount; }).map(it => `${esc(it.title)} changed since final bill ${esc(invoiceNo(store, i))}`));
  return `<div class="lbl">Final bills</div><section class="card stack" id="finalbills">
    ${invs.map(i => `<div class="list-row" data-act="openinv" data-id="${i.id}" data-from="${p.id}"><div class="grow"><b>${esc(invMeta(i))}</b><small>${fmtDate(i.date)} · ${rs(i.totals.grand)} incl. GST</small></div><span class="pill ${i.status}">${i.status}</span><span class="chev">›</span></div>`).join('')}
    ${changed.map(c => `<div class="warnbox">${c}</div>`).join('')}
    ${can.ok ? `<button class="btn" data-act="mkinv" style="justify-self:start">${I.plus}Make final bill</button>` : `<div class="muted" style="font-size:13px">${esc(can.reason)}</div>`}
  </section>`;
}
ACT.openinv = el => { go({ name: 'invoice', id: el.dataset.id, kind: ui.kind, from: el.dataset.from || null }); };
ACT.openq = el => { const q = store.projects.find(x => x.id === el.dataset.id); if (!q) return toast('That quote is no longer here.'); ui.kind = kindOf(q); ui.tab = 'quote'; go({ name: 'project', id: q.id, kind: ui.kind }); };

/* tick sheet: Make final bill (new) and Change bills (existing draft) */
function tickSheet(q, ticked, billed, title, okAct, okLabel) {
  const items = invoiceItemsFor(q);
  const rows = items.map(it => { const b = billed.get(it.billId); return `<label class="check" style="justify-content:space-between;width:100%"><span><input type="checkbox" data-mk="${it.billId}" data-amt="${it.amount}" ${ticked.includes(it.billId) ? 'checked' : ''}> ${esc(it.title)}${b ? ` <span class="tag">already on ${esc(invMeta(b))}</span>` : ''}</span><span class="money">${rs(it.amount)}</span></label>`; }).join('');
  const none = items.length && items.every(it => billed.has(it.billId));
  openSheet(`<h2>${esc(title)}</h2><div class="muted" style="font-size:13px">Tick the bills this final bill covers. GST is added on the amount after discount.</div>
    ${none ? '<div class="infobox">Every bill of this quote is already on a final bill. You can still tick one.</div>' : ''}
    <div class="stack">${rows}</div>
    <div class="totrow net"><span>Taxable value</span><span class="money" id="mktot"></span></div>
    <div class="acts"><button class="btn" data-act="closesheet">Cancel</button><button class="btn primary" data-act="${okAct}">${esc(okLabel)}</button></div>`);
  mkTotal();
}
function mkTotal() { const t = document.getElementById('mktot'); if (t) t.textContent = rs([...document.querySelectorAll('#sheet [data-mk]')].filter(x => x.checked).reduce((a, x) => a + num(x.dataset.amt), 0)); }
document.addEventListener('change', e => { if (e.target.matches('#sheet [data-mk]')) mkTotal(); });
const tickedIds = () => [...document.querySelectorAll('#sheet [data-mk]')].filter(x => x.checked).map(x => x.dataset.mk);
ACT.mkinv = () => {
  const q = curP(); const can = canMakeInvoice(q); if (!can.ok) return toast(can.reason);
  const billed = billedMap(store, q);
  tickSheet(q, invoiceItemsFor(q).filter(it => !billed.has(it.billId)).map(it => it.billId), billed, 'Make final bill', 'mkdo', 'Create draft');
};
ACT.mkdo = () => {
  const q = curP(), ids = tickedIds(); if (!ids.length) return toast('Tick at least one bill.');
  const inv = createInvoice(store, q, ids); if (!inv) return toast('A final bill cannot be made from this quote yet.');
  store.projects.push(inv); persist(); closeSheet(); toast('Draft final bill created. Nothing is numbered yet.');
  go({ name: 'invoice', id: inv.id, kind: ui.kind, from: q.id });
};
ACT.chginv = () => {
  const inv = curP(), q = store.projects.find(x => x.id === inv.quoteId); if (!q) return toast('The quote is no longer here.');
  const billed = billedMap(store, q); billed.forEach((b, k) => { if (b.id === inv.id) billed.delete(k); });
  tickSheet(q, inv.items.map(it => it.billId), billed, 'Change bills', 'chgdo', 'Apply');
};
ACT.chgdo = () => {
  const inv = curP(), q = store.projects.find(x => x.id === inv.quoteId), ids = tickedIds(); if (!q || inv.status !== 'Draft') return;
  if (!ids.length) return toast('Tick at least one bill.');
  inv.items = invoiceItemsFor(q).filter(it => ids.includes(it.billId)); recalcInvoice(store, inv); histLabel = 'Bills on the invoice'; touchP(inv); closeSheet(); render();
};
ACT.refinv = () => { const inv = curP(); refreshInvoice(store, inv); histLabel = 'Amounts re-read from the quote'; touchP(inv); render(); toast('Amounts re-read from the quote.'); };

/* the bill page */
const gstinSet = () => ensureGst(store.settings).gst.gstin.trim() !== '';
const canIssueNow = () => Drive.isConnected() && !!Drive.token() && navigator.onLine && ['owner', 'shared'].includes(store.meta.syncMode);
VIEWS.invoice = () => {
  const inv = curP(); if (!inv || kindOf(inv) !== 'invoice') { route = { name: 'home', kind: 'invoice' }; ui.kind = 'invoice'; return VIEWS.home(); }
  const s = ensureGst(store.settings), q = store.projects.find(x => x.id === inv.quoteId);
  const draft = inv.status === 'Draft', dis = draft ? '' : ' disabled', b = inv.buyer || {};
  const diff = it => { const sec = q?.sections.find(x => x.id === it.billId); return sec && secNet(sec) !== it.amount; };
  const stateOpts = GST_STATES.map(([n]) => `<option value="${esc(n)}" ${b.state === n ? 'selected' : ''}>${esc(stateLabel(n))}</option>`).join('');
  const body = `
  <section class="card qhead">
    <div class="meta"><span class="${invoiceNo(store, inv) === 'Draft' ? 'draftno' : 'qno'}" data-calc="ino"></span><span class="pill ${inv.status}">${inv.status}</span></div>
    ${inv.renumbered && inv.status !== 'Draft' ? '<div class="warnbox" style="background:var(--bad-bg);color:var(--bad)">Number changed after a clash — re-save the PDF.</div>' : ''}
    ${inv.status === 'Cancelled' ? `<div class="warnbox" style="background:var(--bad-bg);color:var(--bad)">Cancelled${inv.cancelledAt ? ' on ' + fmtDate(inv.cancelledAt.slice(0, 10)) : ''}: ${esc(inv.cancelReason)}</div>` : ''}
    <input class="big" type="text" id="i_name" data-bind="p:name" value="${esc(inv.name)}" aria-label="Project name"${dis}>
    <div class="grid2"><label class="f">Bill date<input type="date" id="i_date" data-bind="p:date" value="${inv.date}"${dis}></label>
    <div class="f">From quote<button class="btn sm" ${q ? `data-act="openq" data-id="${q.id}"` : 'disabled'} style="justify-self:start">${esc(inv.quoteNo)} ›</button></div></div>
  </section>
  <div class="lbl">Bill to</div>
  <section class="card stack">
    <label class="f">Client name<input type="text" id="b_name" data-bind="buyer:name" value="${esc(b.name || '')}"${dis}></label>
    <label class="f">Client GSTIN<input type="text" id="b_gstin" data-bind="buyer:gstin" value="${esc(b.gstin || '')}" maxlength="15" autocapitalize="characters" class="caps" placeholder="Optional"${dis}></label>
    <label class="f">Billing address<textarea id="b_addr" data-bind="buyer:address" rows="3"${dis}>${esc(b.address || '')}</textarea></label>
    <label class="f">State<select id="b_state" data-bind="buyer:state"${dis}><option value="" ${b.state ? '' : 'selected'}>Choose state</option>${stateOpts}</select></label>
    <div class="infobox" data-calc="isup"></div>
  </section>
  <div class="lbl">Bills on this invoice</div>
  <section class="card stack">
    ${inv.items.map(it => `<div class="totrow"><span>${esc(it.title)}${draft && diff(it) ? ' <span class="tag">quote changed</span>' : ''}</span><span class="money">${rs(it.amount)}</span></div>`).join('') || '<div class="muted">No bills ticked.</div>'}
    ${draft ? `<div class="row"><button class="btn sm" data-act="chginv">Change bills</button><button class="btn sm" data-act="refinv">Refresh from quote</button></div>` : ''}
  </section>
  <div class="lbl">GST</div>
  <section class="card stack">
    <label class="f">GST rate (%)<input type="text" inputmode="decimal" id="i_rate" data-bind="p:gstRate" data-int value="${esc(String(inv.gstRate))}"${dis}></label>
    <div class="totrow"><span>Taxable value</span><span class="money">₹<span data-calc="itx"></span></span></div>
    <div class="totrow" data-show="icg:x"><span data-calc="ilcg"></span><span class="money">₹<span data-calc="icg"></span></span></div>
    <div class="totrow" data-show="icg:x"><span data-calc="ilsg"></span><span class="money">₹<span data-calc="isg"></span></span></div>
    <div class="totrow" data-show="iig:x"><span data-calc="ilig"></span><span class="money">₹<span data-calc="iig"></span></span></div>
    <div class="totrow" data-show="ird:x"><span>Round off</span><span class="money" data-calc="ird"></span></div>
    <div class="totrow net"><span>Grand total incl. GST</span><span class="money" data-calc="igr"></span></div>
    <div class="muted" style="font-size:12.5px" data-calc="iwords"></div>
  </section>
  <div class="lbl">PDF</div>
  <section class="card stack">
    <div class="grid2"><label class="f">Title<input type="text" id="i_title" data-bind="pdf:title" value="${esc(inv.pdf.title)}"${dis}></label>
    <label class="f">Copy label<input type="text" id="i_copy" data-bind="pdf:copyLabel" value="${esc(inv.pdf.copyLabel)}"${dis}></label></div>
    <label class="f">Bank account<select id="i_bank" data-bind="p:bankId"${dis}>${s.banks.map(k => `<option value="${k.id}" ${inv.bankId === k.id ? 'selected' : ''}>${esc(k.label)}</option>`).join('')}</select></label>
    <label class="check"><input type="checkbox" id="i_sig" data-bind="pdf:showSignature" ${inv.pdf.showSignature ? 'checked' : ''}${dis}> Signature on the PDF</label>
  </section>
  <section class="card stack">
    ${draft ? `${!gstinSet() ? '<div class="warnbox">Type your studio GSTIN in Settings → GST details first. A bill cannot be issued without it.</div>' : ''}
      ${canIssueNow() ? '' : '<div class="infobox">Connect to issue: the number must come from the studio file.</div>'}
      <div class="row"><button class="btn primary" data-act="issueinv"${canIssueNow() && gstinSet() && inv.items.length ? '' : ' disabled'}>Issue</button><button class="btn danger" data-act="delinv">Delete draft</button></div>`
    : inv.status === 'Issued' ? `<button class="btn danger" data-act="cancelinv" style="justify-self:start">Cancel bill</button>` : '<div class="muted">A cancelled bill keeps its number. Make a new final bill from the quote.</div>'}
  </section>`;
  return { title: invMeta(inv), sub: inv.name, back: true, body,
    bottom: `<div class="bottombar"><div class="bottombar-in"><div class="tot"><span>Grand total incl. GST</span><b class="money" data-calc="igr"></b></div>
      <button class="btn ${draft ? '' : 'primary'}" data-act="invpdf">${I.pdf}PDF</button></div></div>` };
};
ACT.invpdf = async () => {
  const inv = curP(); if (!inv || kindOf(inv) !== 'invoice') return; closeSheet();
  const q = store.projects.find(x => x.id === inv.quoteId), draft = inv.status === 'Draft';
  const v = document.createElement('div'); v.className = 'viewer'; v.id = 'viewer';
  v.innerHTML = `<header><button class="iconbtn" data-act="closeviewer" aria-label="Close">${I.x}</button>
      <div style="flex:1;min-width:0"><b>${esc(draft ? 'Draft final bill' : invoiceNo(store, inv))}</b><div class="muted" style="font-size:12px">${esc(inv.name)}</div></div>
      <button class="chip on" id="allpages" data-act="allpages">All pages</button></header>
    <div class="pages"><div class="muted" style="color:#cfd8d4;padding:40px">Building PDF…</div></div>
    <footer><div class="pagesel" id="pagesel">Exporting all pages</div>
      <button class="btn primary" data-act="sharepdf">Share / Download</button>
      <button class="btn" data-act="drivepdf" ${Drive.isConnected() && !draft ? '' : 'disabled'}>${draft ? 'Draft: not saved to Drive' : 'Save to Drive'}</button></footer>`;
  document.body.appendChild(v);
  try {
    const build = o => QuotePDF.buildInvoice(store, inv, o);
    const bytes = await build();
    lastPdf = { p: inv, bytes, build, name: QuotePDF.invoiceFileName(store, inv), folder: q ? QuotePDF.folderName(store, q) : 'Final bills', n: 0, current: !draft, draft };
    lastPdf.n = await renderPages(bytes, v.querySelector('.pages'));
    updatePageSel();
  } catch (err) {
    console.error(err); v.querySelector('.pages').innerHTML = `<div class="warnbox">The PDF could not be built: ${esc(err.message)}</div>`;
  }
};
ACT.issueinv = () => {
  const inv = curP(); if (!inv || inv.status !== 'Draft') return;
  if (!canIssueNow()) return toast('Connect to issue: the number must come from the studio file.', 3500);
  if (!inv.items.length) return toast('Tick at least one bill first.');
  if (!gstinSet()) return toast('Type your studio GSTIN in Settings → GST details first.', 3500);
  const next = `${(store.settings.gst.invPrefix || 'INV').trim()}/${fyOf(inv.date)}/${pad3(nextSeq(store, fyOf(inv.date), 'invoice'))}`;
  confirmBox(`Issue ${next}?`, 'It cannot be edited after this. The number is given after a sync with the studio file.', 'Issue', () => issueFlow(inv.id), false);
};
/* Sync first so the number comes from the studio file, take it, save, sync again. */
async function issueFlow(id) {
  for (let i = 0; i < 40 && syncing; i++) await new Promise(r => setTimeout(r, 300));
  toast('Syncing before the number is given…');
  if (!await runSync()) return toast('Could not sync, so nothing was issued. Try again when connected.', 4000);
  const inv = store.projects.find(x => x.id === id);
  if (!inv || inv.deleted || inv.status !== 'Draft') { render(); return toast('This bill was changed on another device. Check it before issuing.', 4000); }
  if (!['owner', 'shared'].includes(store.meta.syncMode)) return toast('This account cannot issue bills.', 3500);
  if (!gstinSet()) { render(); return toast('Type your studio GSTIN in Settings → GST details first.', 3500); }
  issueInvoice(store, inv); forget(inv.id); touchP(inv); render(); toast(`Issued ${invoiceNo(store, inv)}.`, 3500); scheduleSync(300);
}
ACT.delinv = () => { const inv = curP(); confirmBox('Delete this draft?', 'The draft is removed. It has no number, so nothing is lost from the series.', 'Delete', () => { deleteInvoice(inv); touchP(inv); toast('Draft deleted.'); route.from ? ACT.back() : go({ name: 'home', kind: 'invoice' }); }); };
ACT.cancelinv = () => {
  const inv = curP(); if (!inv || inv.status !== 'Issued') return;
  openSheet(`<h2>Cancel ${esc(invoiceNo(store, inv))}?</h2><div class="muted" style="font-size:13px">The number is kept and the PDF will say CANCELLED. The quote bills become free to bill again.</div>
    <label class="f">Reason<textarea id="cancelreason" rows="3" placeholder="Why is this bill cancelled?"></textarea></label>
    <div class="acts"><button class="btn" data-act="closesheet">Keep bill</button><button class="btn danger" data-act="cancelinvdo">Cancel bill</button></div>`);
};
ACT.cancelinvdo = () => {
  const inv = curP(), r = (document.getElementById('cancelreason')?.value || '').trim();
  if (!r) return toast('Write a reason first.');
  cancelInvoice(inv, r); touchP(inv); closeSheet(); render(); toast('Bill cancelled. Its number is kept.');
};

/* ================= sync loop ================= */
let syncTimer, syncing = false;
function scheduleSync(delay = 2500) {
  if (!Drive.isConnected()) return;
  clearTimeout(syncTimer); syncTimer = setTimeout(() => runSync(), delay);
}
async function runSync(manual = false) {
  if (!Drive.isConnected()) { setSync('local'); return; }
  if (!navigator.onLine) { setSync('offline'); return; }
  if (!Drive.token() || Drive.needsUpgrade()) { setSync('off'); if (manual) Drive.authorize(); return; }
  if (syncing) { scheduleSync(1500); return; }
  syncing = true; setSync('busy');
  const studioNow = () => Drive.studio()?.folderId || '', studio = studioNow(), editsBefore = edits;
  try {
    const before = JSON.stringify(store.projects); const modeBefore = store.meta.syncMode;
    const wasOpen = unlocked();
    const merged = await Drive.sync(store);
    if (studioNow() !== studio) return; // the studio was switched meanwhile: this late result belongs to the old one
    // v1.12.5: merge once more with what is in memory, so nothing added or edited during the sync is lost
    store = merged.meta.syncMode === 'view' ? merged : { ...mergeStores(store, merged), meta: merged.meta };
    const unsent = edits !== editsBefore && merged.meta.syncMode !== 'view';
    saveLocal(store); setSync(unsent ? 'busy' : 'ok'); studioErr = false; afterSync();
    if (unsent) scheduleSync(2000);
    if (!applyGate()) { render(true); return true; }
    if (!wasOpen) { render(true); return true; }
    if (store.meta.syncMode !== modeBefore) render();
    else if (JSON.stringify(store.projects) !== before && ['home', 'start', 'settings'].includes(route.name)) render();
    else if (route.name === 'settings') render();
    else refreshPane();
    if (manual && !unsent) toast('Synced with Google Drive.');
    return true;
  } catch (e) {
    console.warn(e);
    if (studioNow() !== studio) return; setSync(e.code === 'AUTH' ? 'off' : 'err'); studioErr = e.code === 'STUDIO'; if (studioErr && route.name === 'settings') render();
    if (!unlocked()) { lockBtn = 'Sign in with Google'; lockMsg = `Could not check access: ${esc(e.message)}.`; render(); }
    if (manual) toast(e.code === 'AUTH' ? e.message + '. Tap “Reconnect Drive”.' : 'Sync failed: ' + e.message, 4000);
  } finally { syncing = false; }
}
window.addEventListener('online', () => { if (!unlocked()) render(); runSync(); });
window.addEventListener('offline', () => setSync('offline'));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') runSync(); else { clearTimeout(saveTimer); saveLocal(store); } });

/* ================= boot ================= */
function applyTheme() {
  let t = 'system'; try { t = localStorage.getItem('vfxq.theme') || 'system'; } catch {}
  if (t === 'system') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
}
function boot() {
  applyTheme();
  if (isDemo() && !/^DEMO · /.test(document.title)) document.title = 'DEMO · ' + document.title;
  const msg = Drive.handleRedirect();
  store = loadStore();
  if (store) setReceipts(store.meta?.scReceipts, store.projects); // payments from Studio Console, also offline
  if (!store) { store = emptyStore(); saveLocal(store); }
  try { const r = JSON.parse(sessionStorage.getItem('vfxq.route') || 'null'); if (r && VIEWS[r.name]) { route = { ...r, up: false }; if (r.kind) ui.kind = r.kind; } } catch {} // the page before this one may be Google's sign-in: Back then goes to the parent page instead
  try { history.replaceState(route, ''); } catch {}
  syncState = Drive.isConnected() ? (Drive.token() && !Drive.needsUpgrade() ? 'busy' : 'off') : 'local';
  render(true);
  if (msg === 'connected') { gateClear(); render(true); runSync(); } // a new sign-in is always checked first
  else if (msg === 'reconnect') { setSync('off'); }
  else if (msg) { if (!unlocked()) { lockBtn = 'Sign in with Google'; lockMsg = esc(msg); render(); } else toast(msg, 4000); }
  else if (!Drive.maybeSilentRefresh()) runSync();
  if ('serviceWorker' in navigator && !IN_ARTIFACT && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
document.addEventListener('DOMContentLoaded', boot);
