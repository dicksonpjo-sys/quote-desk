/* PDF export — monochrome VishwaaFX letterhead (only the logo is in colour). pdf-lib, fully offline.
   Quote layout: page 1 = summary of all bills, page 2+ = cost breakdown of every bill.
   Single-page layout and On-Site Supervision bills are also built here. */
'use strict';

const QuotePDF = (() => {
  const W = 595.28, H = 841.89, ML = 44, MR = 44, CW = W - ML - MR, BOTTOM = 62;
  // ₹ as a vector path (Carlito glyph, 2048 units/em) — the standard PDF fonts have no rupee sign.
  const RUPEE = { upem: 2048, adv: 1038,
    reg: 'M559 -990Q543 -1080 476 -1129Q409 -1178 289 -1178H122V-1314H918V-1183H604Q663 -1149 693 -1100.5Q723 -1052 732 -990H918V-859H730Q713 -762 647 -690Q581 -618 472 -584Q513 -563 544 -520L883 0H720Q674 0 649 -38L351 -505Q337 -527 320 -536.5Q303 -546 269 -546H122V-672H283Q399 -672 467.5 -723Q536 -774 556 -859H120V-990Z',
    bold: 'M489 -1004Q470 -1065 420.5 -1100.5Q371 -1136 288 -1136H122V-1328H917V-1145H648Q686 -1116 707 -1081Q728 -1046 737 -1004H917V-820H736Q717 -742 666 -678.5Q615 -615 534 -577Q566 -563 594 -541Q622 -519 645 -484L902 0H665Q631 0 607.5 -13.5Q584 -27 569 -52L364 -467Q351 -490 334.5 -500.5Q318 -511 286 -511H122V-688H287Q369 -688 416.5 -724Q464 -760 484 -820H121V-1004Z' };

  const { rgb } = PDFLib;
  const INK = rgb(0.08, 0.08, 0.08), MID = rgb(0.4, 0.4, 0.4), SOFT = rgb(0.6, 0.6, 0.6),
    RULE = rgb(0.8, 0.8, 0.8), BAND = rgb(0.95, 0.95, 0.95), WHITE = rgb(1, 1, 1);
  let pdf, F, FB, logo, mono, ctx;

  /* ---------- text ---------- */
  const okChar = new Map();
  function clean(font, s) {
    s = String(s ?? '').replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
    let out = '';
    for (const ch of s) {
      if (ch === '₹') { out += ch; continue; }
      const k = (font === FB ? 'b' : 'r') + ch;
      if (!okChar.has(k)) { try { font.encodeText(ch); okChar.set(k, true); } catch { okChar.set(k, false); } }
      out += okChar.get(k) ? ch : '?';
    }
    return out;
  }
  const rupW = size => RUPEE.adv / RUPEE.upem * size;
  function width(s, size, bold, sp = 0) {
    const font = bold ? FB : F; s = clean(font, s);
    let w = 0; for (const part of s.split('₹')) w += font.widthOfTextAtSize(part, size);
    w += (s.split('₹').length - 1) * rupW(size);
    return w + (sp ? sp * Math.max(0, [...s].length - 1) : 0);
  }
  /* Draw text; ₹ anywhere; sp = letter spacing (used for small caps labels). */
  function txt(page, s, x, y, { size = 9, bold = false, color = INK, align = 'left', sp = 0, underline = false } = {}) {
    const font = bold ? FB : F; s = clean(font, s);
    const w = width(s, size, bold, sp);
    if (align === 'center') x -= w / 2; else if (align === 'right') x -= w;
    const x0 = x;
    if (sp) {
      for (const ch of s) {
        if (ch === '₹') { page.drawSvgPath(bold ? RUPEE.bold : RUPEE.reg, { x, y, scale: size / RUPEE.upem, color }); x += rupW(size) + sp; continue; }
        page.drawText(ch, { x, y, size, font, color }); x += font.widthOfTextAtSize(ch, size) + sp;
      }
    } else {
      s.split('₹').forEach((part, i) => {
        if (i > 0) { page.drawSvgPath(bold ? RUPEE.bold : RUPEE.reg, { x, y, scale: size / RUPEE.upem, color }); x += rupW(size); }
        if (part) { page.drawText(part, { x, y, size, font, color }); x += font.widthOfTextAtSize(part, size); }
      });
    }
    if (underline) page.drawLine({ start: { x: x0, y: y - 1.5 }, end: { x: x0 + w, y: y - 1.5 }, thickness: 0.4, color });
    return w;
  }
  const label = (page, s, x, y, o = {}) => txt(page, String(s).toUpperCase(), x, y, { size: 6.5, bold: true, color: MID, sp: 0.9, ...o });
  function wrap(s, size, bold, maxW) {
    const words = String(s ?? '').split(/\s+/).filter(Boolean); const lines = []; let cur = '';
    for (let w of words) {
      while (width(w, size, bold) > maxW && w.length > 1) {
        let i = w.length; while (i > 1 && width(w.slice(0, i), size, bold) > maxW) i--;
        if (cur) { lines.push(cur); cur = ''; } lines.push(w.slice(0, i)); w = w.slice(i);
      }
      const t = cur ? cur + ' ' + w : w;
      if (width(t, size, bold) <= maxW) cur = t; else { if (cur) lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }
  const money = n => '₹ ' + inr(n);
  const hline = (page, y, x1 = ML, x2 = W - MR, t = 0.5, color = RULE) => page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness: t, color });
  const cur = () => ctx.pages[ctx.pages.length - 1];

  /* ---------- page furniture ---------- */
  function letterhead(page) {
    const c = ctx.s.company;
    let lh = 0;
    if (logo) { const lw = 150; lh = lw * logo.height / logo.width; page.drawImage(logo, { x: ML, y: H - 38 - lh, width: lw, height: lh }); }
    let y = H - 46; const xr = W - MR;
    txt(page, c.name, xr, y, { size: 10.5, bold: true, align: 'right', sp: 0.6 }); y -= 10;
    txt(page, c.sub, xr, y, { size: 6, color: MID, align: 'right', sp: 1.4 }); y -= 11;
    txt(page, c.address1, xr, y, { size: 7, color: MID, align: 'right' }); y -= 9;
    txt(page, c.address2, xr, y, { size: 7, color: MID, align: 'right' }); y -= 9;
    txt(page, `${c.email}   ·   ${c.mobile}`, xr, y, { size: 7, color: MID, align: 'right' });
    const ry = Math.min(H - 38 - lh, y) - 12;
    hline(page, ry, ML, W - MR, 1.1, INK);
    return ry;
  }
  function watermark(page) {
    const img = mono || logo; if (!img) return;
    const ww = 330, hh = ww * img.height / img.width;
    page.drawImage(img, { x: (W - ww) / 2, y: H * 0.38 - hh / 2, width: ww, height: hh, opacity: 0.05 });
  }
  /* kind: {title, sub, full} — full = title block + meta + client band */
  function newPage(kind, cont = false) {
    const page = pdf.addPage([W, H]); ctx.pages.push(page);
    watermark(page);
    if (isDemo()) { // demo copy: every page says it is not a real quotation
      const t = 'DEMO, not a real quotation';
      page.drawRectangle({ x: W / 2 - 80, y: H - 27, width: 160, height: 14, borderColor: INK, borderWidth: 0.8 });
      txt(page, t, W / 2, H - 23, { size: 7.5, bold: true, align: 'center', sp: 0.8 });
    }
    let y = letterhead(page) - 30;
    const p = ctx.p;
    if (cont) {
      txt(page, kind.title, ML, y + 6, { size: 11, bold: true, sp: 1.6 });
      txt(page, 'continued', ML + width(kind.title, 11, true, 1.6) + 8, y + 6, { size: 8, color: SOFT });
      ctx.y = y - 14; return page;
    }
    // Title + document number block
    txt(page, kind.title, ML, y, { size: 20, bold: true, sp: 2.2 });
    if (kind.sub) txt(page, kind.sub, ML, y - 14, { size: 6.8, bold: true, color: MID, sp: 1.6 });
    const meta = kind.meta || [];
    let my = y + 8;
    meta.forEach(([k, v]) => {
      label(page, k, W - MR - 165, my);
      txt(page, v, W - MR, my, { size: 9, bold: true, align: 'right' }); my -= 13;
    });
    y = Math.min(y - 24, my - 6);
    if (kind.note) {   // e.g. "Cancelled on …: reason" under the title (final bills)
      const nl = wrap(kind.note, 7.4, true, CW - 190).slice(0, 3);
      nl.forEach((t, i) => txt(page, t, ML, (y + 24 - 26 - i * 9.5), { size: 7.4, bold: true }));
      y = Math.min(y, y + 24 - 26 - nl.length * 9.5 - 8);
    }
    if (kind.noBand) { ctx.y = y - 4; return page; }
    // Client band
    const cells = [];
    if (String(p.client || '').trim()) cells.push([p.clientLabel || 'Production', p.client]);
    cells.push([p.projectLabel || 'Project', p.name]);
    if (kind.extra) cells.push(kind.extra);
    const bh = 36; page.drawRectangle({ x: ML, y: y - bh, width: CW, height: bh, color: BAND });
    const cw = CW / cells.length;
    cells.forEach(([k, v], i) => {
      const x = ML + 12 + i * cw;
      label(page, k, x, y - 13);
      const vv = wrap(v, 9.5, true, cw - 20)[0];
      txt(page, vv, x, y - 26, { size: 9.5, bold: true });
    });
    ctx.y = y - bh - 22;
    return page;
  }
  function footer() {
    const n = ctx.pages.length; const c = ctx.s.company;
    ctx.pages.forEach((pg, i) => {
      hline(pg, 40, ML, W - MR, 0.4, RULE);
      txt(pg, `${c.name}   ·   ${c.email}   ·   ${c.mobile}`, ML, 28, { size: 6.6, color: SOFT });
      txt(pg, `${ctx.no}   ·   Page ${i + 1} of ${n}`, W - MR, 28, { size: 6.6, color: SOFT, align: 'right' });
    });
  }
  function ensure(h, kind) { if (ctx.y - h < BOTTOM) { newPage(kind, true); return true; } return false; }

  /* ---------- tables ---------- */
  /* cols: [{w, align, head}] (one w=null flexes). rows: {cells:[{t, align, bold, color, pay}], strong, total} */
  function table(cols, rows, kind) {
    const flex = CW - cols.reduce((a, c) => a + (c.w || 0), 0);
    const ws = cols.map(c => c.w || flex);
    const xs = ws.map((_, i) => ML + ws.slice(0, i).reduce((a, b) => a + b, 0));
    const size = 8.4, lh = 10.6, pad = 6;
    const head = () => {
      const hh = 20; ensure(hh + 18, kind);
      const page = cur(); page.drawRectangle({ x: ML, y: ctx.y - hh, width: CW, height: hh, color: INK });
      cols.forEach((c, i) => {
        const a = c.align || 'left'; const x = a === 'right' ? xs[i] + ws[i] - pad : a === 'center' ? xs[i] + ws[i] / 2 : xs[i] + pad;
        txt(page, c.head.toUpperCase(), x, ctx.y - 13, { size: 6.4, bold: true, color: WHITE, sp: 0.8, align: a });
      });
      ctx.y -= hh;
    };
    head();
    for (const row of rows) {
      const cells = row.cells.map((c, i) => ({ ...c, lines: wrap(c.t, size, c.bold || row.strong, ws[i] - pad * 2) }));
      const h = Math.max(18, ...cells.map(c => c.lines.length * lh + 7.5));
      if (ensure(h, kind)) head();
      const page = cur(); const top = ctx.y;
      if (row.total) hline(page, top, ML, W - MR, 0.9, INK);
      cells.forEach((c, i) => {
        const a = c.align || cols[i].align || 'left';
        const x = a === 'right' ? xs[i] + ws[i] - pad : a === 'center' ? xs[i] + ws[i] / 2 : xs[i] + pad;
        let yy = top - (h - c.lines.length * lh) / 2 - lh + 3;
        for (const ln of c.lines) { txt(page, ln, x, yy, { size, bold: c.bold || row.strong, color: c.color || INK, align: a }); yy -= lh; }
      });
      ctx.y -= h;
      if (!row.total) hline(page, ctx.y, ML, W - MR, 0.45, RULE);
    }
  }
  /* right-aligned summary rows + black total bar */
  function totals(rows, total, kind, note) {
    const bw = 236, x = W - MR - bw;
    ensure(rows.length * 16 + 50, kind);
    ctx.y -= 6;
    for (const [k, v, strong] of rows) {
      ctx.y -= 15;
      txt(cur(), k, x + 10, ctx.y, { size: 8.2, color: strong ? INK : MID, bold: !!strong });
      txt(cur(), v, W - MR - 10, ctx.y, { size: 8.4, bold: !!strong, align: 'right' });
    }
    if (total !== null && total !== undefined) {
      ctx.y -= 10; const bh = 26;
      cur().drawRectangle({ x, y: ctx.y - bh, width: bw, height: bh, color: INK });
      txt(cur(), 'TOTAL', x + 10, ctx.y - 16.5, { size: 7.5, bold: true, color: WHITE, sp: 1.6 });
      txt(cur(), money(total), W - MR - 10, ctx.y - 17.5, { size: 12, bold: true, color: WHITE, align: 'right' });
      ctx.y -= bh;
    }
    if (note) { ctx.y -= 12; txt(cur(), note, W - MR, ctx.y, { size: 6.8, color: MID, align: 'right' }); }
  }

  /* ---------- payments received (v1.9.0): instalments above Received / Balance due ---------- */
  /* No Studio Console wording and no warning here: this goes to clients. */
  function payBlock(store, p, kind) {
    const bk = payBook(store, p);
    if (!bk.items.length) return;
    const g = bk.scope === 'group';
    ensure(80, kind); ctx.y -= 20;
    txt(cur(), g ? `PAYMENTS RECEIVED  ·  PROJECT ${bk.name.toUpperCase()}, ALL QUOTES` : 'PAYMENTS RECEIVED', ML, ctx.y, { size: 7.4, bold: true, sp: 1.2 });
    ctx.y -= 8;
    const refOf = i => [i.ref, i.note].filter(Boolean).join(' · ');
    const rows = bk.items.map(i => ({ cells: g
      ? [{ t: fmtDate(i.date) || '–' }, { t: i.quoteNo, color: MID }, { t: refOf(i) || '–', color: MID }, { t: money(i.amount) }]
      : [{ t: fmtDate(i.date) || '–' }, { t: refOf(i) || '–', color: MID }, { t: money(i.amount) }] }));
    table(g ? [{ w: 80, head: 'Date' }, { w: 120, head: 'Quote no.' }, { w: null, head: 'Reference' }, { w: 100, head: 'Amount', align: 'right' }]
            : [{ w: 80, head: 'Date' }, { w: null, head: 'Reference' }, { w: 110, head: 'Amount', align: 'right' }], rows, kind);
    const sum = [];
    if (g && bk.total !== null) sum.push(['Project total (approved quotes)', money(bk.total)]);
    sum.push(['Received', money(bk.received)]);
    if (bk.balance !== null) sum.push(['Balance due', money(bk.balance), true]);
    if (bk.advance > 0) sum.push(['Advance received', money(bk.advance)]);
    totals(sum, null, kind);
  }

  /* ---------- notes, bank, signature ---------- */
  function blocks(list, kind) {
    for (const b of list) {
      if (b.style === 'bank') { bank(kind); continue; }
      const items = (b.items || []).filter(t => String(t).trim());
      if (!items.length) continue;
      ensure(40, kind); ctx.y -= 20;
      if (b.heading) {
        label(cur(), b.heading.replace(/:$/, ''), ML, ctx.y, { color: INK, size: 6.8 });
        hline(cur(), ctx.y - 5, ML, ML + 22, 0.9, INK); ctx.y -= 17;
      }
      items.forEach((it, i) => {
        const pre = b.style === 'numbered' ? pad2(i + 1) : b.style === 'bullets' ? '–' : '';
        const ind = pre ? 18 : 0;
        const lines = wrap(it, 7.8, false, CW - ind);
        ensure(lines.length * 10.4 + 3, kind);
        if (pre) txt(cur(), pre, ML, ctx.y, { size: 7.4, bold: true, color: SOFT });
        lines.forEach(l => { txt(cur(), l, ML + ind, ctx.y, { size: 7.8, color: INK }); ctx.y -= 10.4; });
        ctx.y -= b.style === 'numbered' ? 3.5 : 1.5;
      });
    }
  }
  function bank(kind) {
    const b = bankOf(ctx.store, ctx.p); if (!b || !b.accNo) return;
    const rows = [['Account name', b.accName], ['Bank', b.bank + (b.branch ? ', ' + b.branch : '')], ['Account no.', b.accNo], ['IFSC', b.ifsc]];
    if (b.mobile) rows.push(['Mobile', b.mobile]);
    const h = rows.length * 12.5 + 30; ensure(h + 22, kind); ctx.y -= 22;
    const page = cur(); const bw = 260;
    page.drawRectangle({ x: ML, y: ctx.y - h, width: bw, height: h, borderColor: INK, borderWidth: 0.7 });
    label(page, 'Account details', ML + 12, ctx.y - 15, { color: INK });
    let y = ctx.y - 31;
    rows.forEach(([k, v]) => { txt(page, k, ML + 12, y, { size: 7.4, color: MID }); txt(page, v, ML + 82, y, { size: 8, bold: true }); y -= 12.5; });
    ctx.y -= h;
  }
  function signature(kind) {
    if (ctx.p.pdf?.showSignature === false) return;
    const sg = ctx.s.signatories.find(x => x.id === ctx.p.signatoryId) || ctx.s.signatories[0];
    ensure(92, kind); ctx.y -= 30;
    const page = cur(); let y = ctx.y;
    txt(page, 'Yours sincerely,', ML, y, { size: 8.2, color: MID }); y -= 34;
    hline(page, y + 10, ML, ML + 150, 0.6, INK);
    if (sg) {
      txt(page, sg.name, ML, y, { size: 9, bold: true }); y -= 11;
      txt(page, `${sg.title}, ${ctx.s.company.name}`, ML, y, { size: 7.6, color: MID }); y -= 10;
      if (sg.phone) { txt(page, 'Ph: ' + sg.phone, ML, y, { size: 7.6, color: MID }); y -= 10; }
    }
    ctx.y = y;
  }

  /* ---------- images ---------- */
  async function embedAny(src) {
    let bytes;
    if (src.startsWith('data:')) bytes = Uint8Array.from(atob(src.split(',')[1]), c => c.charCodeAt(0));
    else bytes = new Uint8Array(await (await fetch(src)).arrayBuffer());
    return src.startsWith('data:image/jp') ? pdf.embedJpg(bytes) : pdf.embedPng(bytes);
  }
  async function loadImages(s) {
    try { logo = await embedAny(s.logo || 'logo.png'); } catch (e) { console.warn('logo', e); logo = null; }
    try { mono = await embedAny(s.logo ? (s.logoMono || s.logo) : 'logo_mono.png'); } catch { mono = null; }
  }

  /* ---------- breakdown of one bill ---------- */
  function billBreakdown(p, sec, i, kind) {
    const showMin = p.pdf?.showMinutes !== false;
    ensure(96, kind); ctx.y -= 6;
    const page = cur();
    // The bill heading exactly as typed (v1.5.0); the position label only when it is empty.
    txt(page, secTitle(p, i), ML, ctx.y, { size: 9.5, bold: true });
    const amt = money(secNet(sec));
    txt(page, amt, W - MR, ctx.y, { size: 9.5, bold: true, align: 'right' });
    // Screen time beside the heading (v1.7.2): before the amount, nothing when 0.
    const dur = secDuration(sec);
    if (dur > 0) txt(page, 'Screen time ' + mmss(dur), W - MR - width(amt, 9.5, true) - 16, ctx.y, { size: 9.5, color: MID, align: 'right' });
    if (sec.subtitle) { ctx.y -= 12; txt(page, sec.subtitle, ML, ctx.y, { size: 7.6, color: MID }); }
    ctx.y -= 10;
    const cols = [{ w: 26, head: '#', align: 'center' }, { w: null, head: 'Description' }, { w: 52, head: 'Seconds', align: 'right' }];
    if (showMin) cols.push({ w: 50, head: 'Min:Sec', align: 'right' });
    cols.push({ w: 66, head: 'Rate / sec', align: 'right' }, { w: 84, head: 'Amount', align: 'right' });
    const rows = sec.lines.map((l, j) => {
      const r = l.type === 'rate'; const a = lineAmount(l);
      const c = [{ t: String(j + 1), color: SOFT }, { t: l.desc }, { t: r && num(l.sec) ? String(num(l.sec)) : '' }];
      if (showMin) c.push({ t: r && num(l.sec) ? mmss(l.sec) : '', color: MID });
      c.push({ t: r && num(l.rate) ? money(l.rate) : '', color: MID }, { t: a ? money(a) : '–' });
      return { cells: c };
    });
    const tot = [{ t: '' }, { t: 'Total' }, { t: '' }];
    if (showMin) tot.push({ t: '' });
    tot.push({ t: '' }, { t: money(secGross(sec)) });
    rows.push({ cells: tot, strong: true, total: true });
    table(cols, rows, kind);
    if (secDiscount(sec) !== 0) {
      const lblD = sec.discountType === 'percent' ? `Discount ${num(sec.discount)}%` : 'Discount';
      ctx.y -= 2;
      [[lblD, '– ' + money(secDiscount(sec)), false], ['After discount', money(secNet(sec)), true]].forEach(([k, v, st]) => {
        ctx.y -= 14; txt(cur(), k, W - MR - 236 + 10, ctx.y, { size: 8.2, color: st ? INK : MID, bold: st });
        txt(cur(), v, W - MR - 6, ctx.y, { size: 8.4, bold: st, align: 'right' });
      });
    }
    ctx.y -= 26;
  }

  /* ---------- main ---------- */
  async function build(store, p, opts = {}) {
    pdf = await PDFLib.PDFDocument.create();
    F = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
    FB = await pdf.embedFont(PDFLib.StandardFonts.HelveticaBold);
    okChar.clear();
    const s = store.settings;
    ctx = { store, s, p, pages: [], y: 0, no: quoteNo(store, p) };
    await loadImages(s);
    pdf.setTitle(`${ctx.no} ${p.name}`); pdf.setAuthor(s.company.name); pdf.setCreator('VishwaaFX Quote Desk');

    const o = p.pdf || {};
    const sup = kindOf(p) === 'supervision';
    const meta = [[sup ? 'Bill no.' : 'Quote no.', ctx.no], ['Date', fmtDate(p.date)]];
    if (!sup) meta.push(['Valid till', fmtDate(validTill(p))]);
    const main = { title: o.title || (sup ? 'ON-SITE SUPERVISION' : 'QUOTATION'), sub: o.copyLabel || '', meta };
    const byPlace = pl => (p.blocks || []).filter(b => b.placement === pl);
    const gst = o.showGst !== false ? (o.gstText || 'GST if applicable @ 18%, not included') : '';
    newPage(main);

    if (sup) {
      const rows = p.sections[0].lines.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).map((l, j) => ({ cells: [{ t: String(j + 1), color: SOFT }, { t: fmtDate(l.date), color: MID }, { t: l.desc }, { t: money(lineAmount(l)) }] }));
      table([{ w: 26, head: '#', align: 'center' }, { w: 82, head: 'Date' }, { w: null, head: 'Description' }, { w: 100, head: 'Amount', align: 'right' }], rows, main);
      const sec = p.sections[0];
      totals(secDiscount(sec) ? [['Subtotal', money(secGross(sec))], ['Discount', '– ' + money(secDiscount(sec))]] : [], secNet(sec), main, gst);
      if (o.showPayment) payBlock(store, p, main);
      blocks([...byPlace('quote'), ...byPlace('breakdown'), ...byPlace('end')], main);
      signature(main);
    } else if (p.singlePage) {
      const rows = []; let n = 0;
      p.sections.forEach((sec, i) => sec.lines.forEach(l => {
        const r = l.type === 'rate' && num(l.sec);
        rows.push({ cells: [{ t: String(++n), color: SOFT }, { t: l.desc + (r ? `  (${num(l.sec)} sec × ${money(l.rate)})` : '') }, { t: lineAmount(l) ? money(lineAmount(l)) : '–' }] });
      }));
      table([{ w: 26, head: '#', align: 'center' }, { w: null, head: 'Description' }, { w: 110, head: 'Amount', align: 'right' }], rows, main);
      const gross = p.sections.reduce((a, x) => a + secGross(x), 0), net = p.sections.reduce((a, x) => a + secNet(x), 0);
      totals(gross !== net ? [['Subtotal', money(gross)], ['Discount', '– ' + money(gross - net)]] : [], net, main, gst);
      if (o.showPayment && !(p.mode === 'tiers' && !p.selectedTier)) payBlock(store, p, main);
      blocks([...byPlace('quote'), ...byPlace('breakdown'), ...byPlace('end')], main);
      signature(main);
    } else {
      // Page 1 — summary of every bill
      const tiers = p.mode === 'tiers';
      const cols = [{ w: 26, head: '#', align: 'center' }, { w: null, head: tiers ? 'Option' : 'Bill' }];
      cols.push({ w: 110, head: 'Amount', align: 'right' });
      const rows = p.sections.map((sec, i) => {
        const d = secTitle(p, i);
        const c = [{ t: String(i + 1), color: SOFT }, { t: d }];
        c.push({ t: money(secNet(sec)) });
        return { cells: c };
      });
      table(cols, rows, main);
      if (tiers) {
        ctx.y -= 14; txt(cur(), 'Each option is priced separately. Please confirm the option you choose.', W - MR, ctx.y, { size: 7.4, color: MID, align: 'right' });
        if (gst) { ctx.y -= 11; txt(cur(), gst, W - MR, ctx.y, { size: 6.8, color: MID, align: 'right' }); }
      } else {
        const total = p.sections.reduce((a, x) => a + secNet(x), 0);
        totals([], total, main, gst);
      }
      if (o.showPayment && !(tiers && !p.selectedTier)) payBlock(store, p, main);
      blocks(byPlace('quote'), main);
      signature(main);

      // Page 2+ — cost breakdown of every bill, one after another
      const bk = { title: 'COST BREAKDOWN', sub: tiers ? 'QUALITY OPTIONS' : `${p.sections.length} ${p.sections.length === 1 ? 'BILL' : 'BILLS'}`, meta };
      newPage(bk);
      p.sections.forEach((sec, i) => billBreakdown(p, sec, i, bk));
      blocks(byPlace('breakdown'), bk);
      blocks(byPlace('end'), bk);
    }

    // Keep only the pages the user picked, then number them.
    if (Array.isArray(opts.pages) && opts.pages.length) {
      const keep = new Set(opts.pages);
      for (let i = ctx.pages.length - 1; i >= 0; i--) if (!keep.has(i)) { pdf.removePage(i); ctx.pages.splice(i, 1); }
    }
    footer();
    return pdf.save();
  }

  /* ---------- project statement (v1.6.0): every quote of a project group in one PDF ----------
     Page 1: each quote (number · title · status · total) with its bills under it, one grand total,
     the lead quote's notes and signature. Then the breakdown of every bill, grouped by quote. */
  const billsOf = q => q.mode === 'tiers' ? q.sections.filter(x => !q.selectedTier || x.id === q.selectedTier) : q.sections;
  async function buildProject(store, quotes, name, opts = {}) {
    pdf = await PDFLib.PDFDocument.create();
    F = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
    FB = await pdf.embedFont(PDFLib.StandardFonts.HelveticaBold);
    okChar.clear();
    const s = store.settings, lead = quotes[0];
    const nos = quotes.map(q => quoteNo(store, q));
    ctx = { store, s, p: { ...lead, name }, pages: [], y: 0, no: `Project statement · ${name}` };
    await loadImages(s);
    pdf.setTitle(`Project statement ${name}`); pdf.setAuthor(s.company.name); pdf.setCreator('VishwaaFX Quote Desk');
    const meta = [['Date', fmtDate(todayStr())], ...nos.map((n, i) => [i ? '' : (nos.length > 1 ? 'Quote nos.' : 'Quote no.'), n])];
    const main = { title: 'PROJECT STATEMENT', sub: `${quotes.length} ${quotes.length === 1 ? 'QUOTE' : 'QUOTES'}`, meta };
    const o = lead.pdf || {};
    const gst = o.showGst !== false ? (o.gstText || 'GST if applicable @ 18%, not included') : '';
    const byPlace = pl => (lead.blocks || []).filter(b => b.placement === pl);
    newPage(main);
    const rows = [];
    quotes.forEach(q => {
      rows.push({ strong: true, cells: [{ t: '' }, { t: `${quoteNo(store, q)}   ${q.name}` }, { t: q.status, color: MID }, { t: money(projectValue(q)) }] });
      billsOf(q).forEach((sec, j) => rows.push({ cells: [{ t: String(j + 1), color: SOFT }, { t: secTitle(q, q.sections.indexOf(sec)) }, { t: '' }, { t: money(secNet(sec)) }] }));
    });
    table([{ w: 26, head: '#', align: 'center' }, { w: null, head: 'Quote / bill' }, { w: 86, head: 'Status' }, { w: 110, head: 'Amount', align: 'right' }], rows, main);
    const total = quotes.reduce((a, q) => a + projectValue(q), 0);
    totals([], total, main, gst);
    payBlock(store, lead, main);
    blocks(byPlace('quote'), main);
    signature(main);
    const nb = quotes.reduce((a, q) => a + billsOf(q).length, 0);
    const bk = { title: 'COST BREAKDOWN', sub: `${nb} ${nb === 1 ? 'BILL' : 'BILLS'}`, meta };
    newPage(bk);
    quotes.forEach(q => {
      ensure(120, bk); ctx.y -= 4;
      txt(cur(), `${quoteNo(store, q)}   ${q.name}`, ML, ctx.y, { size: 10.5, bold: true });
      hline(cur(), ctx.y - 6, ML, W - MR, 0.9, INK); ctx.y -= 24;
      billsOf(q).forEach(sec => billBreakdown(q, sec, q.sections.indexOf(sec), bk));
    });
    blocks(byPlace('breakdown'), bk);
    blocks(byPlace('end'), bk);
    if (Array.isArray(opts.pages) && opts.pages.length) {
      const keep = new Set(opts.pages);
      for (let i = ctx.pages.length - 1; i >= 0; i--) if (!keep.has(i)) { pdf.removePage(i); ctx.pages.splice(i, 1); }
    }
    footer();
    return pdf.save();
  }

  /* ---------- final bill / tax invoice (v1.8.0) ---------- */
  const inr2s = n => '₹ ' + inr2(n);
  /* a light diagonal word across every page (DRAFT, CANCELLED) */
  function diagonal(word) {
    ctx.pages.forEach(page => {
      const size = 96, w = FB.widthOfTextAtSize(word, size), a = 40 * Math.PI / 180;
      page.drawText(word, { x: W / 2 - Math.cos(a) * w / 2 + Math.sin(a) * size * 0.35, y: H / 2 - Math.sin(a) * w / 2 - Math.cos(a) * size * 0.35, size, font: FB, color: INK, opacity: 0.09, rotate: PDFLib.degrees(40) });
    });
  }
  function partyBox(page, x, y, w, head, rows) {
    // rows: [{t, bold}] already wrapped to the box width; returns the box height
    const h = 28 + rows.length * 10.6;
    page.drawRectangle({ x, y: y - h, width: w, height: h, borderColor: INK, borderWidth: 0.7 });
    label(page, head, x + 10, y - 14, { color: INK });
    rows.forEach((r, i) => txt(page, r.t, x + 10, y - 28 - i * 10.6, { size: 8, bold: !!r.bold, color: r.mute ? MID : INK }));
    return h;
  }
  async function buildInvoice(store, inv, opts = {}) {
    pdf = await PDFLib.PDFDocument.create();
    F = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
    FB = await pdf.embedFont(PDFLib.StandardFonts.HelveticaBold);
    okChar.clear();
    const s = ensureGst(store.settings), g = s.gst;
    const no = invoiceNo(store, inv), draft = inv.status === 'Draft', cancelled = inv.status === 'Cancelled';
    ctx = { store, s, p: inv, pages: [], y: 0, no: draft ? 'DRAFT' : no };
    await loadImages(s);
    pdf.setTitle(`${draft ? 'DRAFT' : no} ${inv.name}`); pdf.setAuthor(s.company.name); pdf.setCreator('VishwaaFX Quote Desk');
    const o = inv.pdf || {}, t = inv.totals, b = inv.buyer || {};
    const main = {
      title: o.title || 'TAX INVOICE', sub: o.copyLabel || '',
      meta: [['Invoice no.', draft ? 'DRAFT' : no], ['Date', fmtDate(inv.date)], ['Quote no.', inv.quoteNo]],
      noBand: true,
      note: cancelled ? `Cancelled${inv.cancelledAt ? ' on ' + fmtDate(inv.cancelledAt.slice(0, 10)) : ''}: ${inv.cancelReason || ''}` : ''
    };
    newPage(main);
    // Supplier and Billed to, side by side
    const bw = (CW - 12) / 2, tw = bw - 20, c = s.company, page = cur();
    const w = (str, bold) => wrap(str, 8, bold, tw).map((t, i) => ({ t, bold: bold && i === 0 }));
    const sup = [...w(g.legalName.trim() || c.name, true)];
    if (g.gstin.trim()) sup.push(...w('GSTIN: ' + g.gstin.trim().toUpperCase()));
    if (g.state) sup.push(...w('State: ' + stateLabel(g.state)));
    sup.push(...w(c.address1, false).map(r => ({ ...r, mute: true })), ...w(c.address2, false).map(r => ({ ...r, mute: true })));
    const bill = [...w(b.name || inv.client || '—', true)];
    if ((b.gstin || '').trim()) bill.push(...w('GSTIN: ' + b.gstin.trim().toUpperCase()));
    String(b.address || '').split('\n').map(x => x.trim()).filter(Boolean).forEach(l => bill.push(...w(l, false).map(r => ({ ...r, mute: true }))));
    bill.push(...w('Place of supply: ' + (stateLabel(b.state) || '—')));
    const n = Math.max(sup.length, bill.length);
    ensure(28 + n * 10.6 + 30, main);
    const h = partyBox(cur(), ML, ctx.y, bw, 'Supplier', sup), h2 = partyBox(cur(), ML + bw + 12, ctx.y, bw, 'Billed to', bill);
    ctx.y -= Math.max(h, h2) + 16;
    // Project band
    ensure(36, main);
    const bh = 36; cur().drawRectangle({ x: ML, y: ctx.y - bh, width: CW, height: bh, color: BAND });
    label(cur(), inv.projectLabel || 'Project', ML + 12, ctx.y - 13);
    txt(cur(), wrap(inv.name, 9.5, true, CW - 24)[0], ML + 12, ctx.y - 26, { size: 9.5, bold: true });
    ctx.y -= bh + 18;
    // Items
    const rows = inv.items.map((it, i) => ({ cells: [{ t: String(i + 1), color: SOFT }, { t: it.title }, { t: money(it.amount) }] }));
    table([{ w: 26, head: '#', align: 'center' }, { w: null, head: 'Description' }, { w: 110, head: 'Amount', align: 'right' }], rows, main);
    // Totals
    const trows = [['Taxable value', inr2s(t.taxable)]];
    if (inv.supply === 'intra') { const hr = String(+(num(inv.gstRate) / 2).toFixed(2)); trows.push([`CGST @ ${hr}%`, inr2s(t.cgst)], [`SGST @ ${hr}%`, inr2s(t.sgst)]); }
    else trows.push([`IGST @ ${num(inv.gstRate)}%`, inr2s(t.igst)]);
    if (t.roundOff !== 0) trows.push(['Round off', (t.roundOff > 0 ? '+ ' : '- ') + inr2s(Math.abs(t.roundOff))]);
    totals(trows, t.grand, main, null);
    ensure(40, main); ctx.y -= 22;
    const words = wrap('Amount in words: ' + amountInWords(t.grand), 8.4, true, CW);
    words.forEach(l => { txt(cur(), l, ML, ctx.y, { size: 8.4, bold: true }); ctx.y -= 11; });
    bank(main);
    signature(main);
    if (Array.isArray(opts.pages) && opts.pages.length) {
      const keep = new Set(opts.pages);
      for (let i = ctx.pages.length - 1; i >= 0; i--) if (!keep.has(i)) { pdf.removePage(i); ctx.pages.splice(i, 1); }
    }
    if (draft) diagonal('DRAFT'); else if (cancelled) diagonal('CANCELLED');
    footer();
    return pdf.save();
  }
  /* INV-26-27-001 <project>.pdf in the quote's folder; a draft is named DRAFT so it is never mistaken */
  const invoiceFileName = (store, inv) => `${inv.status === 'Draft' ? 'DRAFT' : invoiceNo(store, inv).replace(/\//g, '-')} ${inv.name}`.replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.pdf';
  const safe = t => String(t).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  const projectFileName = name => safe(`Project statement ${name} ${fmtDate(todayStr())}`) + '.pdf';
  const projectFolderName = name => safe(`Project ${name}`);

  function fileName(store, p) {
    return `${quoteNo(store, p).replace(/\//g, '-')} ${p.name}`.replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.pdf';
  }
  function folderName(store, p) {
    return `${quoteNo(store, p, false).replace(/\//g, '-')} ${p.name}`.replace(/[\\/:*?"<>|]+/g, ' ').trim();
  }
  /* One PDF at a time (v1.12.8): the builders share the open document above, so each waits its turn,
     in the order asked. A build that fails gives its error to its own caller and frees the queue. */
  let queue = Promise.resolve();
  const inTurn = make => (...args) => {
    const out = queue.then(() => make(...args));
    queue = out.catch(() => {});
    return out;
  };
  return { build: inTurn(build), buildProject: inTurn(buildProject), buildInvoice: inTurn(buildInvoice),
    invoiceFileName, fileName, folderName, projectFileName, projectFolderName };
})();
