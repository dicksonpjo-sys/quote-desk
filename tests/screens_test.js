/* Opens every screen at phone size and builds every PDF layout, failing on any page error.
   Run: node tests/screens_test.js   (uses the Playwright that comes with Claude Code's cloud
   container; on a computer: npm i playwright && npx playwright install chromium) */
'use strict';
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.ttf': 'font/ttf', '.mjs': 'text/javascript' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');

(async () => {
  await new Promise(r => srv.listening ? r() : srv.once('listening', r));
  const port = srv.address().port;
  const b = await chromium.launch(); const SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  let fail = 0; const ok = (name, cond, extra = '') => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : ' ' + extra)); if (!cond) fail++; };
  // v1.3.2: a fresh browser sees only the lock screen, and the public code holds no studio data
  await pg.goto(`http://127.0.0.1:${port}/index.html`); await pg.waitForTimeout(1000);
  ok('fresh browser: lock screen', await pg.evaluate(() => /Sign in with Google/.test(document.body.innerText) && !document.querySelector('[data-act=open]')));
  ok('fresh browser: no quotes stored', await pg.evaluate(() => store.projects.length === 0));
  ok('public code has no bank numbers', await pg.evaluate(() => defaultSettings().banks.every(b => !b.accNo && !b.ifsc)));
  ok('clicks do nothing while locked', await pg.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<button id="x" data-act="go" data-r="settings"></button>'); document.getElementById('x').click(); return route.name !== 'settings'; }));
  // Sign in through a stub Drive that answers every call, as the studio account
  await pg.route('https://www.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json',
    body: JSON.stringify({ id: 'x', files: [], permissions: [], modifiedTime: '2026-11-23T10:00:00.000Z', user: { emailAddress: 'vishwaafxacc@gmail.com' } }) }));
  await pg.evaluate(() => { localStorage.setItem('vfxq.token', JSON.stringify({ value: 't', scope: 'https://www.googleapis.com/auth/drive', exp: Date.now() + 3600e3 })); localStorage.setItem('vfxq.connected', 'true'); });
  await pg.reload(); await pg.waitForTimeout(1500);
  ok('allowed account: app opens', await pg.evaluate(() => unlocked() && !!document.querySelector('.topbar')));
  await pg.addScriptTag({ path: path.join(ROOT, 'tests/fixtures/sample.js') });
  await pg.evaluate(() => { sampleProjects(store); saveLocal(store); render(); });

  for (const kind of ['quote', 'supervision']) {
    await pg.evaluate(k => ACT.kind({ dataset: { v: k } }), kind); await pg.waitForTimeout(200);
    ok(`dashboard (${kind})`, await pg.evaluate(() => document.querySelectorAll('[data-act=open]').length > 0));
  }
  const projects = await pg.evaluate(() => store.projects.filter(p => !p.deleted).map(p => ({ id: p.id, name: p.name, kind: p.kind || 'quote' })));
  for (const p of projects) {
    const tabs = p.kind === 'supervision' ? [null] : ['quote', 'pay', 'terms', 'pdf', 'versions'];
    for (const t of tabs) {
      await pg.evaluate(([id, kind, t]) => { ui.kind = kind; if (t) ui.tab = t; go({ name: 'project', id, kind }); }, [p.id, p.kind, t]); await pg.waitForTimeout(150);
      ok(`${p.name} · ${t || 'bill'}`, await pg.evaluate(() => document.body.innerText.length > 200));
    }
    const layouts = p.kind === 'supervision' ? [false] : [false, true];
    for (const single of layouts) {
      const size = await pg.evaluate(async ([id, single]) => { const p = store.projects.find(x => x.id === id); const keep = p.singlePage; p.singlePage = single; const bytes = await QuotePDF.build(store, p); p.singlePage = keep; return bytes.length; }, [p.id, single]);
      ok(`${p.name} · PDF ${p.kind === 'supervision' ? 'supervision bill' : single ? 'single page' : 'summary + breakdown'} (${Math.round(size / 1024)} KB)`, size > 2000);
    }
  }
  await pg.evaluate(() => { ui.tab = 'quote'; go({ name: 'project', id: store.projects.find(p => !p.deleted && (p.kind || 'quote') === 'quote').id, kind: 'quote' }); });
  await pg.evaluate(() => ACT.pdf()); await pg.waitForTimeout(2500);
  ok('PDF preview shows pages', await pg.evaluate(() => document.querySelectorAll('#viewer [data-pg]').length > 0));
  await pg.evaluate(() => ACT.closeviewer());
  // v1.4.0: versions, view, compare, version PDF, and nothing hidden behind the total bar
  await pg.evaluate(() => { const p = store.projects.find(x => !x.deleted && kindOf(x) === 'quote' && x.mode !== 'tiers' && x.sections.some(s => s.lines.some(l => l.type === 'rate'))); ui.tab = 'versions'; go({ name: 'project', id: p.id, kind: 'quote' }); });
  await pg.evaluate(() => { ACT.newrev(); ACT.confirmok(); const p = curP(); const l = p.sections.flatMap(x => x.lines).find(x => x.type === 'rate'); l.sec = String(num(l.sec) + 5); touchP(p); ui.tab = 'versions'; render(); });
  ok('versions tab lists Original and R1', await pg.evaluate(() => /Original/.test(document.body.innerText) && /R1 ·/.test(document.body.innerText)));
  await pg.evaluate(() => ACT.compare());
  ok('compare shows the changed line', await pg.evaluate(() => /Changed/.test(document.getElementById('cmpout')?.innerText || '')));
  await pg.evaluate(() => { closeSheet(); ACT.viewver({ dataset: { v: '0' } }); });
  ok('view a saved version', await pg.evaluate(() => /Original/.test(document.getElementById('sheet')?.innerText || '') && !!document.querySelector('#sheet .vt')));
  await pg.evaluate(() => ACT.pdf({ dataset: { rev: '0' } })); await pg.waitForTimeout(2500);
  ok('PDF of the original version (no -R1)', await pg.evaluate(() => document.querySelectorAll('#viewer [data-pg]').length > 0 && !/-R1/.test(lastPdf.name)));
  await pg.evaluate(() => ACT.closeviewer());
  for (const t of ['quote', 'pay', 'versions']) {
    await pg.evaluate(t => { ui.tab = t; render(true); window.scrollTo(0, document.body.scrollHeight); }, t); await pg.waitForTimeout(150);
    const [last, bar] = await pg.evaluate(() => [document.querySelector('main').lastElementChild.getBoundingClientRect().bottom, document.querySelector('.bottombar').getBoundingClientRect().top]);
    ok(`${t} tab: last card clear of the total bar (${Math.round(last)} < ${Math.round(bar)})`, last <= bar);
  }
  ok('quote tab: labelled sections and column headings', await pg.evaluate(() => { ui.tab = 'quote'; render(); const t = document.body.innerText; return /DETAILS/.test(t) && /BILLS/.test(t) && /TOTALS & PAYMENTS/.test(t) && !!document.querySelector('.colh'); }));
  // v1.6.0: project page (bills collapsed, Expand all) and one project PDF
  await pg.evaluate(() => { const qs = store.projects.filter(x => !x.deleted && kindOf(x) === 'quote').slice(0, 2); qs.forEach(q => { q.groupId = qs[0].id; touchP(q); }); ui.kind = 'quote'; ui.cat = 'All'; ui.status = 'All'; ui.q = ''; go({ name: 'home', kind: 'quote' }); });
  await pg.waitForTimeout(200);
  ok('dashboard shows the project card', await pg.evaluate(() => !!document.querySelector('.gcard [data-act=opengroup]')));
  await pg.evaluate(() => document.querySelector('[data-act=opengroup]').click()); await pg.waitForTimeout(200);
  ok('project page: bills start collapsed', await pg.evaluate(() => { const d = [...document.querySelectorAll('details.bill')]; return d.length > 1 && d.every(x => !x.open); }));
  await pg.evaluate(() => document.getElementById('expandall').click());
  ok('project page: Expand all opens every bill', await pg.evaluate(() => [...document.querySelectorAll('details.bill')].every(x => x.open)));
  await pg.evaluate(() => ACT.projpdf()); await pg.waitForTimeout(3500);
  ok('project PDF builds with every quote', await pg.evaluate(() => document.querySelectorAll('#viewer [data-pg]').length >= 2 && /Project statement/.test(lastPdf.name)));
  await pg.evaluate(() => ACT.closeviewer());
  // v1.8.0 CP2: final bills (synthetic quote only; the GSTIN is made up)
  const shot = async n => { await pg.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove())); if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, n + '.png') }); };
  const txt = () => pg.evaluate(() => document.body.innerText);
  const fb = await pg.evaluate(() => {
    ensureGst(store.settings); store.settings.gst.gstin = ''; store.settings.gst.legalName = 'Sample Studio Pvt Ltd'; touchS();
    const mk = (name, status) => { const q = createProject(store, { name, client: 'Sample Client Pvt Ltd', templateId: store.settings.templates.find(t => (t.kind || 'quote') === 'quote').id }); q.status = status; q.sections[0].name = 'Initial Bill'; q.sections[0].lines = [newLine('Roto and comp', 'lump', '', '', '100000')]; q.sections.push(newSection('Additional Bill A')); q.sections[1].lines = [newLine('Extra shots', 'lump', '', '', '50000')]; store.projects.push(q); return q.id; };
    return { ok: mk('Sample Film', 'Approved'), draft: mk('Sample Draft Quote', 'Draft') };
  });
  await pg.evaluate(() => { ui.q = ''; go({ name: 'start' }); }); await pg.waitForTimeout(200);
  ok('start screen: three cards', await pg.evaluate(() => document.querySelectorAll('.startcard').length === 3 && /Final Bills/.test(document.body.innerText)));
  await shot('01-start-three-cards');
  await pg.evaluate(() => ACT.kind({ dataset: { v: 'invoice' } })); await pg.waitForTimeout(200);
  ok('final bills list (empty)', await pg.evaluate(() => /No final bills yet/.test(document.body.innerText) && !document.querySelector('.fab')));
  await pg.evaluate(id => { ui.kind = 'quote'; ui.tab = 'quote'; go({ name: 'project', id, kind: 'quote' }); }, fb.draft); await pg.waitForTimeout(200);
  ok('quote page, not approved: grey line, no button', await pg.evaluate(() => /can be made once the quote is Approved/.test(document.body.innerText) && !document.querySelector('[data-act=mkinv]')));
  await pg.evaluate(id => { go({ name: 'project', id, kind: 'quote' }); }, fb.ok); await pg.waitForTimeout(200);
  ok('quote page, approved: Final bills card with Make final bill', await pg.evaluate(() => /FINAL BILLS/i.test(document.body.innerText) && !!document.querySelector('[data-act=mkinv]')));
  await pg.evaluate(() => ACT.mkinv()); await pg.waitForTimeout(150);
  ok('Make final bill sheet: both bills ticked, taxable 1,50,000', await pg.evaluate(() => document.querySelectorAll('#sheet [data-mk]:checked').length === 2 && /1,50,000/.test(document.getElementById('mktot').textContent)));
  await shot('02-make-final-bill-sheet');
  await pg.evaluate(() => ACT.mkdo()); await pg.waitForTimeout(250);
  ok('draft bill page (same state): CGST + SGST, grand 1,77,000, words', await pg.evaluate(() => { const t = document.body.innerText; return route.name === 'invoice' && curP().supply === 'intra' && /CGST @ 9%/.test(t) && /SGST @ 9%/.test(t) && document.querySelector('[data-show="iig:x"]').hidden && !document.querySelector('[data-show="icg:x"]').hidden && /1,77,000/.test(t) && /Rupees One Lakh Seventy Seven Thousand Only/.test(t); }));
  await pg.evaluate(() => { const i = document.getElementById('b_gstin'); i.value = '29ABCDE1234F1Z5'; i.dispatchEvent(new Event('input', { bubbles: true })); const a = document.getElementById('b_addr'); a.value = '12 Sample Road\nBengaluru'; a.dispatchEvent(new Event('input', { bubbles: true })); const st = document.getElementById('b_state'); st.value = 'Karnataka'; st.dispatchEvent(new Event('change', { bubbles: true })); });
  await pg.waitForTimeout(150);
  ok('draft bill page (other state): IGST 18%, CGST hidden', await pg.evaluate(() => /IGST @ 18%/.test(document.body.innerText) && document.querySelector('[data-show="icg:x"]').hidden && !document.querySelector('[data-show="iig:x"]').hidden && curP().supply === 'inter' && curP().totals.igst === 27000));
  // Dickson, 10 Dec 2026: Issue is blocked while the studio GSTIN is empty
  const gate = () => pg.evaluate(() => { store.meta.syncMode = 'owner'; const btn = document.querySelector('[data-act=issueinv]'); return { disabled: btn.disabled, warn: /Type your studio GSTIN/.test(document.body.innerText), can: canIssueNow() }; });
  let g0 = await gate();
  ok('empty studio GSTIN: Issue off, with the line to type it in Settings', g0.disabled && g0.warn, JSON.stringify(g0));
  await pg.evaluate(() => { store.settings.gst.gstin = '32ABCDE1234F1Z5'; touchS(); render(); });
  g0 = await gate();
  ok('studio GSTIN typed: Issue on (when connected)', g0.can ? (!g0.disabled && !g0.warn) : (g0.disabled && !g0.warn), JSON.stringify(g0));
  await shot('03-final-bill-draft');
  ok('draft: PDF button is on', await pg.evaluate(() => !document.querySelector('[data-act=invpdf]').disabled));
  ok('quote page shows the bill as in draft', await pg.evaluate(() => { const id = curP().quoteId; go({ name: 'project', id, kind: 'quote' }); return /in draft bill/.test(document.body.innerText) && /Draft/.test(document.getElementById('finalbills').innerText); }));
  const invId = await pg.evaluate(() => store.projects.find(x => kindOf(x) === 'invoice').id);
  await pg.evaluate(id => go({ name: 'invoice', id, kind: 'quote', from: curP().id }), invId); await pg.waitForTimeout(150);
  await pg.evaluate(() => { const inv = curP(); issueInvoice(store, inv); touchP(inv); render(); }); await pg.waitForTimeout(150);
  ok('issued bill page: number, locked fields, Cancel bill', await pg.evaluate(() => /INV\/26-27\/001/.test(document.body.innerText) && [...document.querySelectorAll('main [data-bind]')].every(x => x.disabled) && !!document.querySelector('[data-act=cancelinv]') && !document.querySelector('[data-act=issueinv]')));
  await shot('04-final-bill-issued');
  await pg.evaluate(() => ACT.cancelinv()); await pg.waitForTimeout(100);
  await pg.evaluate(() => ACT.cancelinvdo()); // no reason: refused
  ok('cancel needs a reason', await pg.evaluate(() => curP().status === 'Issued' && !!document.getElementById('cancelreason')));
  await pg.evaluate(() => { document.getElementById('cancelreason').value = 'Wrong client details'; ACT.cancelinvdo(); }); await pg.waitForTimeout(150);
  ok('cancelled bill page: reason shown, number kept, read-only', await pg.evaluate(() => /Cancelled/.test(document.body.innerText) && /Wrong client details/.test(document.body.innerText) && /INV\/26-27\/001/.test(document.body.innerText) && !document.querySelector('[data-act=cancelinv]')));
  // v1.8.0 CP3: tax invoice PDFs (made-up data)
  const sizes = await pg.evaluate(async () => {
    const base = store.projects.find(x => kindOf(x) === 'invoice'); const out = {};
    const variants = {
      draft: c => { c.status = 'Draft'; c.seq = null; },
      'issued same state': c => { c.status = 'Issued'; c.seq = 1; c.buyer.state = 'Kerala'; },
      'issued other state': c => { c.status = 'Issued'; c.seq = 2; c.buyer.state = 'Karnataka'; },
      cancelled: c => { c.status = 'Cancelled'; c.seq = 3; c.cancelledAt = '2026-12-12T10:00:00Z'; c.cancelReason = 'Wrong client details entered, a new bill will be made'; },
      supervision: c => { c.status = 'Issued'; c.seq = 4; c.items = [{ billId: 'x', title: 'On-site supervision', amount: 25000 }]; },
      'long (continues)': c => { c.status = 'Issued'; c.seq = 5; c.items = Array.from({ length: 45 }, (_, i) => ({ billId: 'b' + i, title: 'Bill number ' + (i + 1) + ' with a fairly long heading that wraps onto a second line of the table', amount: 10000 + i })); c.buyer.address = 'Line one of a long address\nLine two\nLine three\nLine four'; },
    };
    for (const [k, mut] of Object.entries(variants)) {
      const c = clone(base); mut(c); recalcInvoice(store, c);
      if (c.status === 'Cancelled') c.totals = base.totals;
      const bytes = await QuotePDF.buildInvoice(store, c); const d = await PDFLib.PDFDocument.load(bytes); out[k] = [bytes.length, d.getPageCount()];
    }
    return out;
  });
  for (const [k, [n, pages]] of Object.entries(sizes)) ok(`final bill PDF · ${k} (${Math.round(n / 1024)} KB, ${pages} page${pages > 1 ? 's' : ''})`, n > 2000 && (k !== 'long (continues)' || pages > 1) && (k === 'long (continues)' || pages === 1), `${n} ${pages}`);
  const pdfShot = async (n, mut) => {
    await pg.evaluate(mut); await pg.evaluate(() => { const i = curP(); recalcInvoice(store, i); if (i.status === 'Cancelled') i.totals = i.totals; render(); ACT.invpdf(); }); await pg.waitForTimeout(2800);
    ok(`PDF viewer opens for the bill (${n})`, await pg.evaluate(() => document.querySelectorAll('#viewer [data-pg]').length > 0));
    await shot(n); await pg.evaluate(() => ACT.closeviewer());
  };
  await pg.evaluate(() => { const i = store.projects.find(x => kindOf(x) === 'invoice'); go({ name: 'invoice', id: i.id, kind: 'quote', from: i.quoteId }); });
  await pdfShot('05-pdf-cancelled', () => {});
  ok('draft PDF cannot be saved to Drive', await pg.evaluate(() => { const i = curP(); i.status = 'Draft'; i.seq = null; render(); ACT.invpdf(); return true; }));
  await pg.waitForTimeout(2800);
  ok('draft PDF: Drive button off and nothing saved', await pg.evaluate(() => { const b = document.querySelector('[data-act=drivepdf]'); return b.disabled && lastPdf.draft === true && /^DRAFT /.test(lastPdf.name); }));
  await shot('06-pdf-draft'); await pg.evaluate(() => ACT.closeviewer());
  await pdfShot('07-pdf-issued-same-state', () => { const i = curP(); i.status = 'Issued'; i.seq = 1; i.buyer.state = 'Kerala'; });
  ok('issued PDF: named INV-… in the quote folder', await pg.evaluate(() => { const q = store.projects.find(x => x.id === curP().quoteId); return /^INV-\d\d-\d\d-001 Sample Film\.pdf$/.test(lastPdf.name) && lastPdf.folder === QuotePDF.folderName(store, q); }));
  await pdfShot('08-pdf-issued-other-state', () => { const i = curP(); i.buyer.state = 'Karnataka'; });
  await pg.evaluate(() => { const i = curP(); i.status = 'Cancelled'; i.cancelledAt = nowISO(); i.cancelReason = 'x'; i.seq = 1; render(); });
  await pg.evaluate(() => ACT.back()); await pg.waitForTimeout(150);
  ok('back from the bill returns to its quote, bill free again', await pg.evaluate(() => route.name === 'project' && !/billed ·/.test(document.getElementById('totals').innerText)));
  await pg.evaluate(() => ACT.kind({ dataset: { v: 'invoice' } })); await pg.waitForTimeout(150);
  ok('final bills list with a bill', await pg.evaluate(() => document.querySelectorAll('#plist [data-act=openinv]').length === 1 && /Cancelled/.test(document.getElementById('plist').innerText)));
  await pg.evaluate(() => go({ name: 'settings', kind: 'quote' })); await pg.waitForTimeout(250);
  ok('settings: GST & final bills card', await pg.evaluate(() => { const d = [...document.querySelectorAll('details.acc')].find(x => /GST & final bills/.test(x.innerText)); d.open = true; return !!d && !!document.getElementById('g_rate') && document.getElementById('g_rate').value === '18'; }));
  await pg.evaluate(() => { store.projects = store.projects.filter(x => x.name !== 'Sample Film' && x.name !== 'Sample Draft Quote' && kindOf(x) !== 'invoice'); });
  await pg.evaluate(() => go({ name: 'settings', kind: 'quote' })); await pg.waitForTimeout(300);
  ok('settings', await pg.evaluate(() => /Google Drive/.test(document.body.innerText)));
  ok('no page or console errors', errs.length === 0, JSON.stringify(errs));
  await b.close(); srv.close();
  console.log(fail ? `\n${fail} failed` : '\nALL SCREENS PASSED'); process.exit(fail ? 1 : 0);
})();
