/* VishwaaFX Quote Desk — data model, defaults, calculations */
'use strict';

const APP_VERSION = '1.12.10';
const STORE_KEY = 'vfxq.data.v2';

const uid = (p = 'id') => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const nowISO = () => new Date().toISOString();
const todayStr = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const pad2 = n => String(n).padStart(2, '0');
const pad3 = n => String(n).padStart(3, '0');
const clone = o => JSON.parse(JSON.stringify(o));
const num = v => { const n = parseFloat(String(v ?? '').replace(/,/g, '')); return isFinite(n) ? n : 0; };

/* Indian number format: 13,93,650 */
function inr(n) {
  n = Math.round(num(n));
  const neg = n < 0; let s = String(Math.abs(n));
  let last3 = s.slice(-3); const rest = s.slice(0, -3);
  if (rest) last3 = ',' + last3;
  return (neg ? '-' : '') + rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + last3;
}
const rs = n => '₹' + inr(n);
/* Paise in Indian format (v1.8.0): 1,111.05 and 12,34,567.50 */
const round2 = x => Math.round((num(x) + Number.EPSILON) * 100) / 100;
function inr2(n) {
  n = round2(n); const neg = n < 0; const [w, f] = Math.abs(n).toFixed(2).split('.');
  return (neg ? '-' : '') + inr(w) + '.' + f;
}
/* Amount in words, Indian system: "Rupees Fourteen Thousand Five Hundred Sixty Seven Only" */
const W_ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const W_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
function wordsBelow1000(n) {
  const out = [];
  if (n >= 100) { out.push(W_ONES[Math.floor(n / 100)], 'Hundred'); n %= 100; }
  if (n >= 20) { out.push(W_TENS[Math.floor(n / 10)]); n %= 10; }
  if (n > 0) out.push(W_ONES[n]);
  return out.join(' ');
}
function amountInWords(n) {
  n = Math.round(num(n));
  if (n === 0) return 'Rupees Zero Only';
  const neg = n < 0; n = Math.abs(n);
  const crore = Math.floor(n / 1e7), lakh = Math.floor(n / 1e5) % 100, thou = Math.floor(n / 1e3) % 100, rest = n % 1000;
  const parts = [];
  if (crore) parts.push(wordsBelow1000(crore) + ' Crore');
  if (lakh) parts.push(wordsBelow1000(lakh) + ' Lakh');
  if (thou) parts.push(wordsBelow1000(thou) + ' Thousand');
  if (rest) parts.push(wordsBelow1000(rest));
  return 'Rupees ' + (neg ? 'Minus ' : '') + parts.join(' ') + ' Only';
}
const mmss = s => { s = Math.round(num(s)); return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60); };
const fmtDate = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${d}-${m}-${y}`; };
function addDays(iso, days) {
  const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + num(days));
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
/* Indian financial year (Apr–Mar): 2026-09-15 -> "26-27" */
function fyOf(iso) {
  const [y, m] = iso.split('-').map(Number);
  const start = m >= 4 ? y : y - 1;
  return pad2(start % 100) + '-' + pad2((start + 1) % 100);
}

const STATUSES = ['Draft', 'Sent', 'Approved', 'In Progress', 'Closed', 'Lost'];
const PAY_STATUSES = ['Pending', 'Partial', 'Paid'];

/* ---------------- GST (v1.8.0) ---------------- */
/* GST state / UT codes as on the GST portal's state code list (services.gst.gov.in, "State Code" list).
   Checked against public GST state code lists (Tally, ClearTax, Zoho), 10 Dec 2026; CBIC not reachable.
   Codes 25 and 28 are retired and not listed. */
const GST_STATES = [
  ['Jammu and Kashmir', '01'], ['Himachal Pradesh', '02'], ['Punjab', '03'], ['Chandigarh', '04'], ['Uttarakhand', '05'],
  ['Haryana', '06'], ['Delhi', '07'], ['Rajasthan', '08'], ['Uttar Pradesh', '09'], ['Bihar', '10'], ['Sikkim', '11'],
  ['Arunachal Pradesh', '12'], ['Nagaland', '13'], ['Manipur', '14'], ['Mizoram', '15'], ['Tripura', '16'], ['Meghalaya', '17'],
  ['Assam', '18'], ['West Bengal', '19'], ['Jharkhand', '20'], ['Odisha', '21'], ['Chhattisgarh', '22'], ['Madhya Pradesh', '23'],
  ['Gujarat', '24'], ['Dadra and Nagar Haveli and Daman and Diu', '26'], ['Maharashtra', '27'], ['Karnataka', '29'], ['Goa', '30'],
  ['Lakshadweep', '31'], ['Kerala', '32'], ['Tamil Nadu', '33'], ['Puducherry', '34'], ['Andaman and Nicobar Islands', '35'],
  ['Telangana', '36'], ['Andhra Pradesh', '37'], ['Ladakh', '38'], ['Other Territory', '97']
];
const stateCode = name => (GST_STATES.find(x => x[0] === name) || [])[1] || '';
const stateLabel = name => name ? name + (stateCode(name) ? ' (' + stateCode(name) + ')' : '') : '';
/* settings.gst always exists with every key (old phones and old files have none). */
function ensureGst(settings) {
  settings.gst = { ...defaultSettings().gst, ...(settings.gst || {}) };
  return settings;
}

/* v1.14.0 demo copy (card T27). True only in the demo build, whose js/config.js sets VFXQ_DEMO; the real copy never does.
   The wall between demo and real: a demo copy refuses any settings without settings.demo, a real copy refuses any with it. */
const isDemo = () => typeof window !== 'undefined' && !!window.VFXQ_DEMO;
const demoWall = s => !!s && isDemo() !== !!s.demo;
/* ---------------- Defaults ---------------- */
function defaultSettings() { const s = baseSettings(); if (isDemo()) s.demo = true; return s; }
function baseSettings() {
  return {
    updatedAt: '2000-01-01T00:00:00.000Z',
    company: {
      name: 'VISHWAA FX',
      sub: 'VFX STUDIO',
      address1: "72/1408, KISHAN'S SHIVAKRUPA (HOUSE NAME),",
      address2: 'ASHOKA RD, KALOOR, KOCHI, KERALA 682017',
      email: 'vishwaafx@gmail.com',
      mobile: '+91 7736026999'
    },
    scReceiptsId: '',         // v1.10.1: Drive id of studio_console_receipts.json, recorded by the studio account
    scReceipts: { mode: 'find', id: '' }, // v1.11.0: payments file: find (default studio only) | link (by id) | none
    studioKey: '',            // v1.11.0: hidden studio stamp, made once by the studio account; mergeStores refuses a different one
    logo: null,               // data URL; null = bundled logo.png
    numberPrefix: 'VFX',
    validityDays: 30,
    categories: ['Feature Film', 'Web Series', 'Ad Film', 'Music Video', 'Corporate', 'Other'],
    departments: [
      '2D Compositing', 'Cleanup', 'Chroma Comp', 'Roto', 'Match Move', 'Prep / Paint',
      'Crowd Multiplication', 'Skin Retouch', 'Beauty Work', 'Sky Replacement', 'Set Extension',
      '3D Modelling and Texturing', '3D Animation', '3D Animation, Lighting and Rendering',
      '3D Compositing', '3D Compositing and Motion Graphics', 'FX / Simulation', 'AI Generated Shots',
      'Motion Graphics', 'Main Title & End Card', 'All Film Credits & Interval Card',
      'Video Edit', 'Sound Effects', 'Background Music - Standard Licence', 'DI / Colour'
    ],
    signatories: [
      { id: 'sig_dj_sup', name: 'Dickson P Jo', title: 'VFX Supervisor', phone: '+91-7736026999' },
      { id: 'sig_dj_dir', name: 'Dickson P Jo', title: 'VFX Director', phone: '+91-9916551561' },
      { id: 'sig_vn_lp', name: 'Vishal Neeladi', title: 'Line Producer', phone: '+91-9916 551 561' }
    ],
    banks: [
      { id: 'bank_studio', label: 'Studio – Bank of India', accName: 'VISHWAA.FX STUDIO PRIVATE LIMITED', bank: 'Bank Of India',
        accNo: '', ifsc: '', branch: '', mobile: '' }, // real numbers live in Drive, never in this public code
      { id: 'bank_dickson', label: 'Dickson – HDFC', accName: 'Dickson P J', bank: 'HDFC',
        accNo: '', ifsc: '', branch: '', mobile: '' }
    ],
    defaultBank: { quote: 'bank_studio', supervision: 'bank_dickson' },
    /* GST & final bills (v1.8.0). Typed by the owner in Settings; no studio GSTIN or legal name in this public code. */
    gst: { rate: 18, gstin: '', legalName: '', state: 'Kerala', invPrefix: 'INV' },
    supPrefix: 'SUP',
    supDayRate: 5000,
    supItems: ['VFX Supervision', 'Travel', 'Fuel', 'Food', 'Stay', 'Local conveyance', 'Equipment'],
    /* Note blocks library. placement: quote = under the quotation table,
       breakdown = under every cost-breakdown table, end = after the last breakdown. */
    blocks: [
      {
        id: 'blk_terms_film', title: 'Payment terms 40 / 50 / 10 (film)', heading: 'Terms and Conditions:',
        style: 'numbered', placement: 'quote', items: [
          'Make an advance payment of 40% of the total amount, with an email confirmation, for work to start. Once work has started and Prototype Version 01 is ready, we will inform you by email and phone.',
          'Based on your suggestions, we will develop Prototype Version 02. Once it is ready, 50% of the total amount is to be transferred.',
          'When the final output is ready, it will be shared after the balance 10% of the total amount is paid. Final output will only be shared after receiving the payment.',
          'Any extra amendments will be charged extra. The amount quoted is as per the edit reference received on the quotation date.',
          'An additional 30% will be charged for 4K resolution.',
          'The project will be executed as per the process given by COB for effective and hassle-free execution. Major changes outside the agreed scope of work will affect production, and are subject to a schedule change, a revised delivery date and extra costs.'
        ]
      },
      {
        id: 'blk_terms_ad', title: 'Payment terms 50 / 25 / 25 (ad)', heading: 'Terms and Conditions:',
        style: 'plain', placement: 'quote', items: [
          'The quotation is based on the reference video shared by the client.',
          'Background music includes a standard licence only.',
          'Any additional commercial or extended music licensing charges will be billed separately as per the client’s licensing requirements.',
          'Any changes beyond the approved scope or additional revisions may be quoted separately.',
          'Final delivery will be completed within 15 - 18 working days from the date of requirement finalisation and receipt of all necessary inputs.',
          'An advance payment of 50% of the total amount is required to commence work.',
          'A second payment of 25% of the total amount is required at pre-master (after client approval), before it is sent to audio production.',
          'The final payment of the remaining 25% is required before the master files are handed over.'
        ]
      },
      {
        id: 'blk_notes_ad', title: 'Notes – music licence (ad breakdown)', heading: 'Notes',
        style: 'plain', placement: 'breakdown', items: [
          'The quotation is based on the reference video shared by the client.',
          'Background music includes a standard licence only.',
          'Any additional commercial or extended music licensing charges will be billed separately as per the client’s licensing requirements.',
          'Any changes beyond the approved scope or additional revisions may be quoted separately.',
          'Final delivery will be completed within 18 working days from the date of requirement finalisation and receipt of all necessary inputs.'
        ]
      },
      {
        id: 'blk_tax', title: 'Tax note (excl. 18% GST)', heading: '',
        style: 'plain', placement: 'quote', items: ['NB: Amount quoted is excluding tax (18%).']
      },
      {
        id: 'blk_tax_tds', title: 'Tax note + 2% TDS', heading: '',
        style: 'plain', placement: 'quote', items: ['NB: Amount quoted is excluding tax (18%). You can deduct 2% TDS if applicable.']
      },
      {
        id: 'blk_inputs', title: 'VFX inputs & outputs', heading: 'VFX INPUTS & OUTPUTS',
        style: 'bullets', placement: 'end', items: [
          'Shot duration is to be locked before it is sent.',
          'CG reference file of all shots (as a single MOV or MP4) to be provided by the edit team.',
          'Files are to be sent in DPX / EXR format at 4K resolution.',
          'Camera metadata is to be provided for the 3D workflow if required.',
          'Files shot in anamorphic format are to be de-squeezed.',
          'All transitions, time remapping, scaling, reframing and other effects are to be removed.',
          'The texts of the film credits and other text cards are to be provided and updated in the format provided.',
          'Any hard drive required is to be provided.'
        ]
      },
      {
        id: 'blk_deliv', title: 'VFX deliverables', heading: 'VFX DELIVERABLES',
        style: 'bullets', placement: 'end', items: ['4K DPX / EXR 32-bit.', 'Titles and motion graphics: 4K TIFF or as requested.']
      },
      { id: 'blk_bank', title: 'Bank account details', heading: 'ACCOUNT DETAILS', style: 'bank', placement: 'end', items: [] },
      {
        id: 'blk_sup_terms', title: 'Supervision terms', heading: 'Notes',
        style: 'plain', placement: 'end', items: [
          'Supervision is billed per shoot day. Travel, fuel, food and stay are billed at actuals.',
          'Payment is due within 7 days of this bill.'
        ]
      }
    ],
    templates: [
      {
        id: 'tpl_film', kind: 'quote', name: 'Feature film / Web series', mode: 'batches', clientLabel: 'Production', singlePage: false,
        signatoryId: 'sig_dj_sup', blockIds: ['blk_terms_film', 'blk_tax', 'blk_inputs', 'blk_deliv', 'blk_bank']
      },
      {
        id: 'tpl_ad', kind: 'quote', name: 'Ad film – quality options', mode: 'tiers', clientLabel: 'Client', singlePage: false,
        signatoryId: 'sig_dj_dir', blockIds: ['blk_terms_ad', 'blk_notes_ad']
      },
      {
        id: 'tpl_credits', kind: 'quote', name: 'Titles & credits – single page', mode: 'batches', clientLabel: 'Production', singlePage: true,
        signatoryId: 'sig_vn_lp', blockIds: ['blk_terms_film', 'blk_tax_tds']
      },
      {
        id: 'tpl_sup', kind: 'supervision', name: 'On-site supervision', mode: 'batches', clientLabel: 'Production', singlePage: true,
        signatoryId: 'sig_dj_dir', blockIds: ['blk_bank'], showSignature: false
      }
    ],
    categoryTemplate: {
      'Feature Film': 'tpl_film', 'Web Series': 'tpl_film', 'Ad Film': 'tpl_ad',
      'Music Video': 'tpl_film', 'Corporate': 'tpl_ad', 'Other': 'tpl_film'
    }
  };
}

function newLine(desc = '', type = 'rate', sec = '', rate = '', amount = '', date = '') {
  return { id: uid('ln'), desc, type, sec, rate, amount, date };
}
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function billLetter(n) { let s = ''; n++; while (n > 0) { n--; s = LETTERS[n % 26] + s; n = Math.floor(n / 26); } return s; }
/* "Initial Bill", "Additional Bill A", "Additional Bill B" … (options keep their own name) */
function secLabel(p, i) {
  if (p.mode === 'tiers') return p.sections[i]?.name || `Option ${i + 1}`;
  return i === 0 ? 'Initial Bill' : 'Additional Bill ' + billLetter(i - 1);
}
/* The bill heading (v1.5.0): exactly what the user typed, used in the app, on the PDF summary line and
   as the breakdown heading. The position label (Initial Bill, Additional Bill A…) is only the fallback
   when the heading is empty. */
function secTitle(p, i) {
  const sec = p.sections[i];
  return (sec?.name || '').trim() || secLabel(p, i);
}
/* Until v1.4.x a bill could have a separate "line on the quotation page" (summaryDesc). Dickson's
   choice (25 Nov 2026): that line becomes the bill heading. Same input → same output on every phone,
   so it needs no timestamp and cannot fight in a merge. */
function normalizeProject(p) {
  const fix = secs => (secs || []).forEach(sec => {
    const d = String(sec.summaryDesc || '').trim();
    if (d) { sec.name = d; sec.summaryDesc = ''; }
  });
  fix(p.sections);
  (p.revisions || []).forEach(r => fix(r.data?.sections));
  return p;
}
function normalizeStore(s) { (s?.projects || []).forEach(normalizeProject); return s; }
const kindOf = p => p.kind || 'quote';
/* A quote or a supervision bill; false for a final bill (kind 'invoice'). Every quote list uses this. */
const isQuote = p => kindOf(p) !== 'invoice';
function newSection(name = '') {
  return {
    id: uid('sec'), name, summaryDesc: '', subtitle: '', lines: [newLine()],
    discountType: 'none', discount: '', durMode: 'sum', durManual: '',
    pay: { status: 'Pending', received: '', date: '' }
  };
}

/* Fresh project from a template */
function createProject(store, { name, category, client, templateId, date }) {
  const s = store.settings;
  const tpl = s.templates.find(t => t.id === templateId) || s.templates[0];
  const kind = tpl.kind || 'quote';
  date = date || todayStr();
  const fy = fyOf(date);
  const seq = nextSeq(store, fy, kind);
  const p = {
    id: uid('prj'), kind, fy, seq, rev: 0, bankId: s.defaultBank[kind], name: name || 'Untitled project', category: category || s.categories[0],
    clientLabel: tpl.clientLabel || 'Production', client: client || '', projectLabel: 'Project',
    date, validDays: s.validityDays, status: 'Draft', templateId: tpl.id, mode: tpl.mode,
    singlePage: !!tpl.singlePage, signatoryId: tpl.signatoryId,
    blocks: tpl.blockIds.map(id => s.blocks.find(b => b.id === id)).filter(Boolean).map(b => ({ ...clone(b), libId: b.id, id: uid('pb') })),
    sections: [], selectedTier: null, notes: '',
    pdf: { title: kind === 'supervision' ? 'ON-SITE SUPERVISION' : 'QUOTATION', copyLabel: 'ORIGINAL', showPayment: false,
      showGst: kind !== 'supervision', showMinutes: true, gstText: 'GST if applicable @ 18%, not included', showSignature: tpl.showSignature !== false },
    revisions: [], createdAt: nowISO(), updatedAt: nowISO(), deleted: false
  };
  if (kind === 'supervision') {
    const sec = newSection('Supervision');
    sec.lines = [newLine(s.supItems[0], 'lump', '', '', String(s.supDayRate || ''), date)];
    p.sections = [sec];
  } else if (p.mode === 'tiers') {
    p.sections = [newSection('Premium Quality'), newSection('Standard Quality')];
  } else {
    p.sections = [newSection('')];
  }
  return p;
}

/* Deleted quotes still count, so a number that may have gone to a client is never given out again. */
function nextSeq(store, fy, kind = 'quote') {
  let max = 0;
  for (const p of store.projects) if (p.fy === fy && kindOf(p) === kind) max = Math.max(max, p.seq || 0);
  return max + 1;
}
function quoteNo(store, p, withRev = true) {
  const pre = (kindOf(p) === 'supervision' ? store.settings.supPrefix || 'SUP' : store.settings.numberPrefix || 'VFX').trim();
  return `${pre}/${p.fy}/${pad3(p.seq)}` + (withRev && p.rev > 0 ? `-R${p.rev}` : '');
}

/* Final bill number: INV/26-27/001. A Draft has no number yet (given at Issue). */
function invoiceNo(store, inv) {
  if (inv.seq == null) return 'Draft';
  return `${(ensureGst(store.settings).gst.invPrefix || 'INV').trim()}/${inv.fy}/${pad3(inv.seq)}`;
}

/* ---------------- Calculations ---------------- */
function lineAmount(l) { return l.type === 'lump' ? num(l.amount) : num(l.sec) * num(l.rate); }
function secGross(sec) { return sec.lines.reduce((a, l) => a + lineAmount(l), 0); }
function secNet(sec) {
  const g = secGross(sec);
  if (sec.discountType === 'final' && String(sec.discount).trim() !== '') return num(sec.discount);
  if (sec.discountType === 'amount') return g - num(sec.discount);
  if (sec.discountType === 'percent') return Math.round(g * (1 - num(sec.discount) / 100));
  return g;
}
function secDiscount(sec) { return secGross(sec) - secNet(sec); }
/* Duration that goes in the TOTAL row. "max" fixes the 5 depts × 21s = 63s problem. */
function secDuration(sec) {
  const durs = sec.lines.filter(l => l.type !== 'lump').map(l => num(l.sec));
  if (sec.durMode === 'manual') return num(sec.durManual);
  if (sec.durMode === 'max') return durs.length ? Math.max(...durs) : 0;
  return durs.reduce((a, b) => a + b, 0);
}
function sameDurWarning(sec) {
  const durs = sec.lines.filter(l => l.type !== 'lump' && num(l.sec) > 0).map(l => num(l.sec));
  return sec.durMode === 'sum' && durs.length > 2 && durs.every(d => d === durs[0]);
}
function projectValue(p) {
  if (p.mode === 'tiers') {
    const t = p.sections.find(s => s.id === p.selectedTier);
    return t ? secNet(t) : Math.max(0, ...p.sections.map(secNet));
  }
  return p.sections.reduce((a, s) => a + secNet(s), 0);
}
/* ---------------- Payments from Studio Console (v1.7.0) ----------------
   Studio Console records client receipts and publishes them read-only as studio_console_receipts.json.
   Since v1.9.0 every receipt is an instalment against the project total (see Payment book below).
   Never stored in the quote data. */
const SC_FILE = 'studio_console_receipts.json';
const SC = { byBill: new Map(), loose: new Map(), at: null, count: 0 };
function setReceipts(data, projects = []) {
  SC.byBill = new Map(); SC.loose = new Map(); SC.at = data?.generatedAt || null; SC.count = 0;
  const bills = new Map(); // quoteId -> Set(billId)
  for (const p of projects) bills.set(p.id, new Set((p.sections || []).map(x => x.id)));
  for (const r of (data?.receipts || [])) {
    if (!r || r.deleted || !r.quoteId || !(num(r.amount) > 0)) continue;
    const rec = { id: r.id || '', amount: num(r.amount), date: r.date || '', ref: r.ref || '', note: r.note || '' };
    const known = r.billId && bills.get(r.quoteId)?.has(r.billId);
    const map = known ? SC.byBill : SC.loose, key = known ? r.quoteId + '|' + r.billId : r.quoteId;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(rec); SC.count++;
  }
  for (const m of [SC.byBill, SC.loose]) for (const l of m.values()) l.sort((x, y) => String(x.date).localeCompare(String(y.date)));
}
const sumAmt = l => l.reduce((a, r) => a + r.amount, 0);
function looseReceipts(p) { return SC.loose.get(p.id) || []; }

/* ---------------- Payment book (v1.9.0) ----------------
   Studio Console is the one place payments are recorded; Quote Desk only shows them, as instalments
   against the project total (spec docs/specs/v1.9.0-payments.md, sections 2 and 5). Always read payments through
   payBook / projectReceived, never sec.pay (old marks are kept in the data but never counted). */
const dateLast = (a, b) => (a.date ? 0 : 1) - (b.date ? 0 : 1) || String(a.date).localeCompare(String(b.date));
/* The instalments of ONE quote: every console receipt (with or without a bill). Old Quote Desk marks
   (sec.pay) are never counted (v1.9.1). */
function quoteItems(p) {
  const items = [];
  const sup = kindOf(p) === 'supervision';
  const head = (sec, i) => sup ? 'Bill' : secTitle(p, i);
  p.sections.forEach((sec, i) => {
    for (const r of (SC.byBill.get(p.id + '|' + sec.id) || []))
      items.push({ date: r.date, amount: r.amount, ref: r.ref, note: r.note, source: 'console', quoteNo: '', bill: head(sec, i) });
  });
  for (const r of looseReceipts(p)) items.push({ date: r.date, amount: r.amount, ref: r.ref, note: r.note, source: 'console', quoteNo: '', bill: '' });
  /* v1.9.1 (card T10): old Quote Desk marks (sec.pay) are kept in the data but never counted. */
  return items;
}
/* Total of one quote: the sum of its bills; quality options = the approved option, or null before one is approved. */
function quoteTotal(p) {
  if (p.mode !== 'tiers') return projectValue(p);
  const t = p.sections.find(s => s.id === p.selectedTier);
  return t ? secNet(t) : null;
}
/* Everything received against the project total, for the scope of p: its group (2+ live quotes) or itself. */
function payBook(store, p) {
  const gm = p.groupId ? groupMembers(store, p.groupId) : [];
  const group = gm.length > 1;
  const quotes = group ? gm.slice().sort((a, b) => String(a.fy).localeCompare(String(b.fy)) || a.seq - b.seq || a.rev - b.rev) : [p];
  const items = [];
  for (const q of quotes) for (const it of quoteItems(q)) { it.quoteNo = group ? quoteNo(store, q) : ''; items.push(it); }
  items.sort(dateLast);
  const received = round2(sumAmt(items));
  let total;
  if (group) {
    const com = quotes.filter(isCommitted);
    total = com.length ? com.reduce((a, q) => a + (quoteTotal(q) || 0), 0) : null;
  } else total = quoteTotal(p);
  return {
    scope: group ? 'group' : 'quote', name: group ? groupName(store, p.groupId) : '', quotes, items, received, total,
    balance: total === null ? null : Math.max(0, round2(total - received)),
    advance: total === null ? 0 : Math.max(0, round2(received - total)),
    at: SC.at
  };
}
/* What this quote alone received: its console receipts (any bill) plus the old marks that still count. */
function projectReceived(p) { return round2(sumAmt(quoteItems(p))); }
const isCommitted = p => (kindOf(p) === 'supervision' ? ['Sent', 'Approved', 'In Progress', 'Closed'] : ['Approved', 'In Progress', 'Closed']).includes(p.status);
function bankOf(store, p) {
  const s = store.settings;
  return s.banks.find(b => b.id === p.bankId) || s.banks.find(b => b.id === s.defaultBank[kindOf(p)]) || s.banks[0] || { id: '', label: '', accName: '', bank: '', accNo: '', ifsc: '', branch: '', mobile: '' };
}
function projectPending(p) { return isQuote(p) && isCommitted(p) ? Math.max(0, projectValue(p) - projectReceived(p)) : 0; }
function validTill(p) { return addDays(p.date, p.validDays); }
function daysLeft(p) {
  const t = new Date(validTill(p) + 'T23:59:59'); return Math.ceil((t - new Date()) / 86400000);
}

/* Last rate used for a description (same category first, then any) */
function rateHistory(store, desc, category, excludeId) {
  const key = desc.trim().toLowerCase(); if (!key) return null;
  let best = null;
  for (const p of store.projects) {
    if (p.deleted || p.id === excludeId || !isQuote(p)) continue;
    for (const s of p.sections) for (const l of s.lines) {
      if (l.type !== 'rate' || !num(l.rate) || l.desc.trim().toLowerCase() !== key) continue;
      const score = (p.category === category ? 1 : 0) * 1e13 + new Date(p.date).getTime();
      if (!best || score > best.score) best = { score, rate: num(l.rate), project: p.name, category: p.category, date: p.date };
    }
  }
  return best;
}
function allDescriptions(store) {
  const set = new Set(store.settings.departments);
  for (const p of store.projects) if (!p.deleted && isQuote(p)) for (const s of p.sections) for (const l of s.lines) if (l.desc.trim()) set.add(l.desc.trim());
  return [...set].sort((a, b) => a.localeCompare(b));
}

/* ---------------- description groups (v1.12.1) ----------------
   `settings.departments` stays a plain list of strings (an old phone reads it). `settings.descGroups`
   ({lower-case text: group}) holds only what was saved or moved by hand; missing is normal. */
const DESC_MINE = 'My own';
const DESC_GROUPS = ['Comp', 'Prep', 'CG & 3D', 'Beauty', 'Titles', 'Sound & edit', DESC_MINE];
const DESC_BUILTIN = new Map(Object.entries({
  'Comp': ['2D Compositing', 'Chroma Comp', '3D Compositing', 'Sky Replacement', 'Set Extension', 'Crowd Multiplication'],
  'Prep': ['Roto', 'Prep / Paint', 'Cleanup', 'Match Move'],
  'CG & 3D': ['3D Modelling and Texturing', '3D Animation', '3D Animation, Lighting and Rendering', 'FX / Simulation', 'AI Generated Shots'],
  'Beauty': ['Skin Retouch', 'Beauty Work'],
  'Titles': ['Motion Graphics', '3D Compositing and Motion Graphics', 'Main Title & End Card', 'All Film Credits & Interval Card'],
  'Sound & edit': ['Video Edit', 'Sound Effects', 'Background Music - Standard Licence', 'DI / Colour']
}).flatMap(([g, list]) => list.map(t => [t.toLowerCase(), g])));
const descKey = t => String(t ?? '').trim().toLowerCase();
function descGroup(settings, text) {
  const key = descKey(text), map = settings.descGroups;
  const own = map && Object.prototype.hasOwnProperty.call(map, key) ? map[key] : '';
  return DESC_GROUPS.includes(own) ? own : DESC_BUILTIN.get(key) || DESC_MINE;
}
/* The saved list as {t, g}, in group order. */
const descList = settings => settings.departments.map(t => ({ t, g: descGroup(settings, t) })).sort((a, b) => DESC_GROUPS.indexOf(a.g) - DESC_GROUPS.indexOf(b.g));
const hasDesc = (settings, text) => settings.departments.some(t => descKey(t) === descKey(text));
/* The caller stamps the settings (touchS), once per save, move or remove. */
function saveDesc(settings, text, group) {
  const t = String(text).trim(); if (!t || hasDesc(settings, t)) return false;
  settings.departments = [...settings.departments, t];
  settings.descGroups = { ...settings.descGroups, [descKey(t)]: group };
  return true;
}
function moveDesc(settings, text, group) { settings.descGroups = { ...settings.descGroups, [descKey(text)]: group }; }
function removeDesc(settings, text) {
  settings.departments = settings.departments.filter(t => descKey(t) !== descKey(text));
  if (settings.descGroups) { const map = { ...settings.descGroups }; delete map[descKey(text)]; settings.descGroups = map; }
}
/* Every different description on project quotes (not deleted, not supervision or final bills), newest first.
   `skip` = the line being typed on: its half-typed words are not a description yet. */
function usedDescriptions(store, skip) {
  const seen = new Set(), out = [];
  const quotes = store.projects.filter(p => !p.deleted && kindOf(p) === 'quote').sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  for (const p of quotes) for (const s of [...p.sections].reverse()) for (const l of [...s.lines].reverse()) {
    const t = String(l.desc ?? '').trim(), key = descKey(t);
    if (t && l.id !== skip && !seen.has(key)) { seen.add(key); out.push(t); }
  }
  return out;
}
const recentDescriptions = (store, skip, n = 6) => usedDescriptions(store, skip).slice(0, n);
/* Typing narrows across all groups: every word in the text or group name, starts-with first.
   `used` = matching words that are only on old quotes. */
function matchDescriptions(store, q, skip) {
  const words = descKey(q).split(/\s+/).filter(Boolean);
  const rank = t => { const x = t.toLowerCase(); return x.startsWith(words[0]) ? 0 : x.split(/[\s/(]+/).some(w => w.startsWith(words[0])) ? 1 : x.includes(words[0]) ? 2 : 3; };
  const pick = (items, hay) => items.filter(x => words.every(w => hay(x).toLowerCase().includes(w))).sort((a, b) => rank(a.t) - rank(b.t));
  const list = descList(store.settings);
  return { list: pick(list, x => x.t + ' ' + x.g), used: pick(usedDescriptions(store, skip).filter(t => !hasDesc(store.settings, t)).map(t => ({ t })), x => x.t) };
}

/* ---------------- Store ---------------- */
/* ---------------- Studios (v1.11.0) ----------------
   The default studio (VishwaaFX) keeps `vfxq.data.v2`. A linked studio, chosen on this phone with
   localStorage `vfxq.studio` = {folderId, name, ownerEmail, linkedAt}, has its own phone store. */
const STUDIO_REC = 'vfxq.studio';
function activeStudio() { try { const v = JSON.parse(localStorage.getItem(STUDIO_REC) || 'null'); return v && v.folderId ? v : null; } catch { return null; } }
function storeKeyFor(studio) { return studio && studio.folderId ? STORE_KEY + '@' + studio.folderId : STORE_KEY; }
function storeKey() { return storeKeyFor(activeStudio()); }
/* A pasted Drive link or bare id -> {kind: 'folder'|'file', id}, or null when it is not one. */
function parseDriveLink(text) {
  const t = String(text || '').trim(); if (!t) return null;
  if (/^[A-Za-z0-9_-]{10,}$/.test(t)) return { kind: 'folder', id: t }; // a bare id is taken as a folder
  const m0 = t.match(/^(?:https?:\/\/)?(?:[\w-]+\.)*drive\.google\.com(\/[^?#]*)?(?:\?([^#]*))?/i);
  if (!m0) return null;
  const path = m0[1] || '', query = m0[2] || '';
  let m = path.match(/\/folders\/([A-Za-z0-9_-]+)/); if (m) return { kind: 'folder', id: m[1] };
  m = path.match(/\/file\/d\/([A-Za-z0-9_-]+)/); if (m) return { kind: 'file', id: m[1] };
  m = query.match(/(?:^|&)id=([A-Za-z0-9_-]+)(?:&|$)/); if (m) return { kind: 'folder', id: m[1] };
  return null;
}
/* Settings of a brand-new studio: empty letterhead (never VishwaaFX's details), payments off, a fresh stamp. */
function newStudioSettings() {
  const s = defaultSettings();
  s.company = { name: '', sub: '', address1: '', address2: '', email: '', mobile: '' };
  s.scReceipts = { mode: 'none', id: '' };
  s.signatories = []; s.banks = []; s.defaultBank = { quote: '', supervision: '' }; // never VishwaaFX's people or bank (Dickson, 22 Dec 2026)
  s.templates.forEach(t => { t.signatoryId = ''; });
  s.studioKey = 'sk_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 8);
  s.updatedAt = nowISO();
  return s;
}
function studioMismatch(a, b) { const x = a?.studioKey || '', y = b?.studioKey || ''; return !!(x && y && x !== y) || demoWall(a) || demoWall(b); }
function studioError() { const e = new Error('These quotes belong to another studio'); e.code = 'STUDIO'; return e; }

function emptyStore() { return { schema: 1, settings: defaultSettings(), projects: [], meta: {} }; }

function loadStore() {
  try {
    const raw = localStorage.getItem(storeKey());
    if (raw) {
      const s = JSON.parse(raw);
      s.settings = ensureGst({ ...defaultSettings(), ...s.settings });
      s.projects = s.projects || []; s.meta = s.meta || {};
      return normalizeStore(s);
    }
  } catch (e) { console.warn('load failed', e); }
  return null;
}
function saveLocal(store) {
  try { localStorage.setItem(storeKey(), JSON.stringify(store)); return true; }
  catch (e) { console.error('save failed', e); return false; }
}

/* Merge two stores record by record (newest updatedAt wins). */
function mergeStores(a, b) {
  if (studioMismatch(a.settings, b.settings)) throw studioError();
  const key = a.settings?.studioKey || b.settings?.studioKey || '';
  const out = { schema: 1, meta: { ...(a.meta || {}) } };
  out.settings = (new Date(b.settings?.updatedAt || 0) > new Date(a.settings?.updatedAt || 0)) ? b.settings : a.settings;
  ensureGst(out.settings);
  if (key && !out.settings.studioKey) out.settings.studioKey = key; // a newer settings without a stamp never drops it
  const map = new Map();
  for (const p of [...(a.projects || []), ...(b.projects || [])]) {
    const cur = map.get(p.id);
    if (!cur || new Date(p.updatedAt) > new Date(cur.updatedAt)) map.set(p.id, p);
  }
  out.projects = [...map.values()].map(normalizeProject);
  // Two devices offline could hand out the same number: renumber the later one.
  const seen = new Map();
  // Drafts of final bills have no number yet (seq null): never a clash.
  for (const p of [...out.projects].filter(p => !p.deleted && p.seq != null).sort((x, y) => new Date(x.createdAt) - new Date(y.createdAt))) {
    const k = kindOf(p) + p.fy + '/' + p.seq;
    if (seen.has(k)) { p.seq = nextSeq(out, p.fy, kindOf(p)); p.updatedAt = nowISO(); p.renumbered = true; }
    seen.set(kindOf(p) + p.fy + '/' + p.seq, p.id);
  }
  return out;
}

/* ---------------- Project groups (v1.5.0) ----------------
   Quotes for the same film (e.g. Orion's first quote and its later additional quotes) can be grouped.
   Each keeps its own number, PDF and payments; p.groupId = the id of the quote the group started from. */
function groupMembers(store, gid) { return gid ? store.projects.filter(p => !p.deleted && isQuote(p) && p.groupId === gid) : []; }
function groupName(store, gid) {
  const m = groupMembers(store, gid);
  const lead = m.find(p => p.id === gid) || m.slice().sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))[0];
  return lead ? lead.name : '';
}
/* Dashboard sort orders (v1.5.0). Each compares two quotes; the first in the list shows first. */
const SORTS = {
  updated: ['Latest updated', (a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))],
  number: ['Quote no.', (a, b) => String(b.fy).localeCompare(String(a.fy)) || b.seq - a.seq || b.rev - a.rev],
  date: ['Quote date', (a, b) => String(b.date).localeCompare(String(a.date)) || String(b.updatedAt).localeCompare(String(a.updatedAt))],
  amount: ['Amount', (a, b) => projectValue(b) - projectValue(a)],
  client: ['Client', (a, b) => String(a.client || '~').localeCompare(String(b.client || '~')) || String(a.name).localeCompare(String(b.name))],
  status: ['Status', (a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) || String(b.updatedAt).localeCompare(String(a.updatedAt))]
};
/* The dashboard list: single quotes and project groups, in the chosen order. A group shows when any of
   its quotes matches the filters, sorted by its quote that would come first. */
function dashboardItems(store, match, sortKey = 'updated') {
  const cmp = (SORTS[sortKey] || SORTS.updated)[1];
  const items = [], seen = new Set();
  for (const p of store.projects.filter(x => !x.deleted && isQuote(x) && match(x))) {
    if (!p.groupId || groupMembers(store, p.groupId).length < 2) { items.push({ lead: p, quotes: [p] }); continue; }
    if (seen.has(p.groupId)) continue;
    seen.add(p.groupId);
    const quotes = groupMembers(store, p.groupId).sort(cmp);
    const lead = quotes.filter(match).sort(cmp)[0];
    items.push({ group: p.groupId, name: groupName(store, p.groupId), lead, quotes });
  }
  return items.sort((x, y) => cmp(x.lead, y.lead));
}

/* ---------------- Studio Console summary (v1.4.0) ----------------
   quote_desk_index.json, next to the data file. Read by Studio Console; built from the live quote
   data on every sync, so it is current even when no PDF was saved. Never holds bank details. */
const INDEX_FILE = 'quote_desk_index.json';
function indexBill(p, sec, i) {
  const sup = kindOf(p) === 'supervision';
  return {
    id: sec.id, label: sup ? 'Bill' : secLabel(p, i), heading: sup ? 'Bill' : secTitle(p, i), title: (sec.name || '').trim(),
    gross: secGross(sec), discount: secDiscount(sec), amount: secNet(sec),
    screenTimeSec: sup ? null : secDuration(sec)   // v1.9.0: no per-bill payment; payments live in Studio Console
  };
}
function buildIndex(store) {
  const quotes = store.projects.filter(p => !p.deleted && isQuote(p)).map(p => {
    const sup = kindOf(p) === 'supervision', tiers = p.mode === 'tiers';
    // Quality options: only the option the client approved is reported (Dickson, 23 Nov 2026).
    const chosen = tiers ? p.sections.findIndex(s => s.id === p.selectedTier) : -1;
    const bills = tiers ? (chosen >= 0 ? [indexBill(p, p.sections[chosen], chosen)] : []) : p.sections.map((s, i) => indexBill(p, s, i));
    const total = tiers ? (chosen >= 0 ? secNet(p.sections[chosen]) : null) : projectValue(p);
    const received = projectReceived(p);   // v1.9.0: this quote's receipts (any bill); old marks never count
    return {
      id: p.id, quoteNo: quoteNo(store, p), kind: kindOf(p), rev: p.rev || 0,
      studioProjectId: (p.studioId || '').trim() || null,
      groupId: p.groupId && groupMembers(store, p.groupId).length > 1 ? p.groupId : null,
      groupName: p.groupId && groupMembers(store, p.groupId).length > 1 ? groupName(store, p.groupId) : null,
      project: p.name, client: p.client || '', clientLabel: p.clientLabel || 'Production', category: sup ? null : p.category,
      status: p.status, createdAt: p.createdAt, quoteDate: p.date, validTill: sup ? null : validTill(p),
      layout: sup ? 'supervision' : tiers ? 'options' : 'bills', optionApproved: tiers ? chosen >= 0 : null,
      total, received, due: total === null ? null : Math.max(0, total - received), committed: isCommitted(p),
      bills, updatedAt: p.updatedAt,
      pdf: p.lastPdf?.id ? { name: p.lastPdf.name, savedAt: p.lastPdf.at, link: `https://drive.google.com/file/d/${p.lastPdf.id}/view` } : null
    };
  }).sort((a, b) => String(b.quoteDate).localeCompare(String(a.quoteDate)) || a.quoteNo.localeCompare(b.quoteNo));
  return { schema: 1, app: 'VishwaaFX Quote Desk', appVersion: APP_VERSION, currency: 'INR', gst: 'excluded', quotes };
}

/* ---------------- Final bills with GST (v1.8.0, checkpoint 1: data only, no screens yet) ----------------
   A final bill is a record in store.projects with kind 'invoice' (spec docs/specs/v1.8.0-gst-bill.md).
   Nothing here ever changes the quote it is made from. */
const INVOICE_OPEN = ['Draft', 'Issued'];   // statuses that count a quote bill as billed
/* GST on the taxable amount. intra = CGST + SGST halves, inter = IGST; grand total rounded to the rupee. */
function gstTotals(taxable, rate, supply) {
  taxable = round2(taxable); rate = num(rate);
  const half = supply === 'intra' ? round2(taxable * rate / 2 / 100) : 0;
  const igst = supply === 'intra' ? 0 : round2(taxable * rate / 100);
  const exact = round2(taxable + half + half + igst);
  const grand = Math.round(exact);
  return { taxable, cgst: half, sgst: half, igst, roundOff: round2(grand - exact), grand };
}
/* Client in the studio's state -> 'intra' (CGST + SGST); anywhere else -> 'inter' (IGST). */
function supplyOf(store, inv) {
  return (inv.buyer?.state || '') === ensureGst(store.settings).gst.state ? 'intra' : 'inter';
}
/* Live figures while Draft; frozen at Issue. */
function recalcInvoice(store, inv) {
  inv.supply = supplyOf(store, inv);
  inv.totals = gstTotals(inv.items.reduce((a, it) => a + num(it.amount), 0), inv.gstRate, inv.supply);
  return inv;
}
/* sec.id -> the open (Draft or Issued) final bill that has it. Cancelled and deleted bills free a quote bill. */
function billedMap(store, quote) {
  const m = new Map();
  for (const inv of store.projects) {
    if (kindOf(inv) !== 'invoice' || inv.deleted || inv.quoteId !== quote.id || !INVOICE_OPEN.includes(inv.status)) continue;
    for (const it of inv.items || []) if (!m.has(it.billId)) m.set(it.billId, inv);
  }
  return m;
}
/* The quote bills a final bill can take: one per section; option quotes only the approved option. */
function invoiceItemsFor(quote) {
  const sup = kindOf(quote) === 'supervision';
  const secs = quote.mode === 'tiers' ? quote.sections.filter(s => s.id === quote.selectedTier) : quote.sections;
  return secs.map(sec => {
    const i = quote.sections.indexOf(sec);
    let title = secTitle(quote, i);
    if (sup) { const h = (sec.name || '').trim(); title = 'On-site supervision' + (h && h.toLowerCase() !== 'supervision' ? ' – ' + h : ''); }
    return { billId: sec.id, title, amount: secNet(sec) };
  });
}
/* { ok, reason }: D5, committed quotes only; option quotes need the approved option chosen. */
function canMakeInvoice(quote) {
  if (!quote || quote.deleted || !isQuote(quote)) return { ok: false, reason: 'Final bills are made from quotes.' };
  if (!isCommitted(quote)) return { ok: false, reason: kindOf(quote) === 'supervision' ? 'A final bill can be made once the quote is Sent.' : 'A final bill can be made once the quote is Approved.' };
  if (quote.mode === 'tiers' && !quote.sections.some(s => s.id === quote.selectedTier)) return { ok: false, reason: 'Choose the approved option first.' };
  return { ok: true, reason: '' };
}
/* New Draft final bill (not yet in the store). billIds = quote bills to tick; default = the unbilled ones. */
function createInvoice(store, quote, billIds) {
  if (!canMakeInvoice(quote).ok) return null;
  const s = ensureGst(store.settings), billed = billedMap(store, quote), all = invoiceItemsFor(quote);
  const want = billIds || all.filter(it => !billed.has(it.billId)).map(it => it.billId);
  const items = all.filter(it => want.includes(it.billId));
  const date = todayStr(), now = nowISO();
  const inv = {
    id: uid('inv'), kind: 'invoice', quoteId: quote.id, quoteNo: quoteNo(store, quote),
    fy: fyOf(date), seq: null, rev: 0, status: 'Draft', date, issuedAt: '', cancelledAt: '', cancelReason: '',
    name: quote.name, client: quote.client || '', clientLabel: quote.clientLabel || 'Production', projectLabel: quote.projectLabel || 'Project',
    buyer: { name: quote.client || '', gstin: '', address: '', state: s.gst.state },
    supply: 'intra', gstRate: s.gst.rate, items,
    totals: gstTotals(0, s.gst.rate, 'intra'),
    bankId: bankOf(store, quote)?.id || quote.bankId || '', signatoryId: quote.signatoryId,
    pdf: { title: 'TAX INVOICE', copyLabel: 'ORIGINAL', showSignature: quote.pdf?.showSignature !== false },
    sections: [], blocks: [], revisions: [], mode: 'invoice',
    lastPdf: null, createdAt: now, updatedAt: now, deleted: false
  };
  return recalcInvoice(store, inv);
}
/* Draft only: re-read the amounts and headings of the ticked quote bills from the quote (keeps the ticks). */
function refreshInvoice(store, inv) {
  const quote = store.projects.find(p => p.id === inv.quoteId);
  if (!quote || inv.status !== 'Draft') return inv;
  const fresh = invoiceItemsFor(quote);
  inv.items = inv.items.map(it => fresh.find(f => f.billId === it.billId)).filter(Boolean);
  inv.quoteNo = quoteNo(store, quote); inv.updatedAt = nowISO();
  return recalcInvoice(store, inv);
}
/* Draft -> Issued. The caller syncs first (so the number is taken from the studio file), then saves and syncs. */
function issueInvoice(store, inv, date) {
  if (inv.status !== 'Draft' || !inv.items.length) return null;
  if (date) inv.date = date;
  inv.fy = fyOf(inv.date); inv.seq = nextSeq(store, inv.fy, 'invoice');
  recalcInvoice(store, inv);
  inv.status = 'Issued'; inv.issuedAt = nowISO(); inv.updatedAt = nowISO();
  return inv;
}
/* Issued -> Cancelled. The number is kept. */
function cancelInvoice(inv, reason) {
  if (inv.status !== 'Issued') return null;
  inv.status = 'Cancelled'; inv.cancelledAt = nowISO(); inv.cancelReason = String(reason || '').trim(); inv.updatedAt = nowISO();
  return inv;
}
/* Draft only; soft delete so it syncs. */
function deleteInvoice(inv) {
  if (inv.status !== 'Draft') return null;
  inv.deleted = true; inv.updatedAt = nowISO();
  return inv;
}

/* ---------------- Versions (v1.4.0) ----------------
   p.revisions[] holds each sent version ({ rev, savedAt, total, data }); the quote itself is the
   version being edited. Sections, lines and notes keep their ids across versions, so they can be
   matched one to one. */
const REV_FIELDS = ['name', 'client', 'date', 'validDays', 'sections', 'blocks', 'pdf', 'singlePage', 'signatoryId', 'mode', 'selectedTier'];
const revName = rev => rev ? 'R' + rev : 'Original';
function versionsOf(p) {
  const saved = (p.revisions || []).map(r => ({ rev: r.rev, savedAt: r.savedAt, current: false, p: { ...p, ...clone(r.data), rev: r.rev, revisions: [] } }));
  return [...saved, { rev: p.rev || 0, savedAt: p.updatedAt, current: true, p }].sort((a, b) => a.rev - b.rev);
}
function diffVersions(a, b) {
  const out = { totalFrom: projectValue(a), totalTo: projectValue(b), fields: [], bills: [], notes: [] };
  const f = (label, x, y, fmt = v => v ?? '') => { if (String(fmt(x)) !== String(fmt(y))) out.fields.push({ label, from: String(fmt(x)), to: String(fmt(y)) }); };
  f('Project', a.name, b.name); f(a.clientLabel || 'Client', a.client, b.client); f('Date', a.date, b.date, fmtDate);
  f('Valid for (days)', a.validDays, b.validDays); f('Layout', a.mode, b.mode, m => m === 'tiers' ? 'Quality options' : 'Bills');
  f('Pages', a.singlePage, b.singlePage, s => s ? 'Single page' : 'Summary + breakdown');
  const optName = p => { const i = p.sections.findIndex(s => s.id === p.selectedTier); return i >= 0 ? secLabel(p, i) : 'None'; };
  if (a.mode === 'tiers' || b.mode === 'tiers') f('Approved option', optName(a), optName(b));
  const lineVal = l => l.type === 'lump' ? { amount: lineAmount(l) } : { sec: num(l.sec), rate: num(l.rate), amount: lineAmount(l) };
  const ids = [...new Set([...a.sections.map(s => s.id), ...b.sections.map(s => s.id)])];
  for (const id of ids) {
    const ia = a.sections.findIndex(s => s.id === id), ib = b.sections.findIndex(s => s.id === id);
    const sa = a.sections[ia], sb = b.sections[ib];
    const label = sb ? secTitle(b, ib) : secTitle(a, ia);
    if (!sa || !sb) { out.bills.push({ label, change: sa ? 'removed' : 'added', netFrom: sa ? secNet(sa) : 0, netTo: sb ? secNet(sb) : 0, lines: [] }); continue; }
    const lines = [];
    const lids = [...new Set([...sa.lines.map(l => l.id), ...sb.lines.map(l => l.id)])];
    for (const lid of lids) {
      const la = sa.lines.find(l => l.id === lid), lb = sb.lines.find(l => l.id === lid);
      if (!la || !lb) { lines.push({ desc: (lb || la).desc, change: la ? 'removed' : 'added', from: la ? lineVal(la) : null, to: lb ? lineVal(lb) : null }); continue; }
      const va = lineVal(la), vb = lineVal(lb);
      if (la.desc !== lb.desc || JSON.stringify(va) !== JSON.stringify(vb)) lines.push({ desc: lb.desc, descFrom: la.desc !== lb.desc ? la.desc : null, change: 'changed', from: va, to: vb });
    }
    const discChanged = sa.discountType !== sb.discountType || String(sa.discount) !== String(sb.discount);
    const durChanged = secDuration(sa) !== secDuration(sb);
    if (lines.length || discChanged || durChanged || secNet(sa) !== secNet(sb) || (sa.name || '') !== (sb.name || ''))
      out.bills.push({ label, change: 'changed', netFrom: secNet(sa), netTo: secNet(sb), discountFrom: discChanged ? secDiscount(sa) : null, discountTo: discChanged ? secDiscount(sb) : null,
        durFrom: durChanged ? secDuration(sa) : null, durTo: durChanged ? secDuration(sb) : null, lines });
  }
  const bids = [...new Set([...(a.blocks || []).map(x => x.id), ...(b.blocks || []).map(x => x.id)])];
  for (const id of bids) {
    const xa = (a.blocks || []).find(x => x.id === id), xb = (b.blocks || []).find(x => x.id === id);
    if (!xa || !xb) { out.notes.push({ title: (xb || xa).title, change: xa ? 'removed' : 'added', added: [], removed: [] }); continue; }
    const ia = xa.items || [], ib = xb.items || [];
    const added = ib.filter(t => !ia.includes(t)), removed = ia.filter(t => !ib.includes(t));
    if (added.length || removed.length || xa.heading !== xb.heading) out.notes.push({ title: xb.title, change: 'changed', added, removed });
  }
  return out;
}
