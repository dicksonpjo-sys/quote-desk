# T02 — Build v1.8.0, checkpoint 1: maths, data and Settings

Written by the Desk, 10 Dec 2026 16:10 IST, on Dickson's yes to the spec and to starting the build (see board).

## Brief (written by the Desk)
- **Chat:** Quote Desk · Build v1.8.0            **Size:** medium (CP1 of 3; the release is large)
- **Branch:** `build-v1.8.0` (from `main`)
- **Do:** `docs/specs/v1.8.0-gst-bill.md`, checkpoint CP1 (section 9): `settings.gst` + the Settings card
  (section 3), `kind: 'invoice'` helpers and `isQuote`, GST maths, `inr2`, `amountInWords`, `invoiceNo`,
  the `mergeStores` draft skip (2.3), every list skips invoices (2.1), `buildIndex` skips them (5).
- **Read:** the spec; `CLAUDE.md` (data model, sync rules); `js/data.js`; `tests/logic_test.js`.
- **Do not touch:** screens and PDF beyond the Settings card (CP2, CP3); `js/sync.js`; `APP_VERSION`, `CACHE`,
  `?v=` (bumped in CP3); `main`; anything in Google Drive.
- **Stop and ask if:** the spec is silent on a point; never decide tax or billing rules alone. The GST state list
  is copied from the official source and named in a comment.
- **Done when:** `node --check js/*.js` OK; the CP1 logic tests of spec 6.1 added and passing; existing
  `tests/logic_test.js` (92) and `tests/screens_test.js` (45) still pass; pushed; the Desk messaged with the numbers.
  Nothing for Dickson's phone at CP1 except Settings → "GST & final bills" appearing.

## Report (written by the chat when it stops)
- **Status:** CP1 done, pushed on `build-v1.8.0`.
- **What was built:** `js/data.js`: `settings.gst` (rate 18, gstin, legalName, state Kerala, invPrefix INV) with `ensureGst` (used on load, merge and the Settings card, so old files and old phones get the defaults); `GST_STATES`, `stateCode`, `stateLabel`; `isQuote`; `round2`, `inr2`, `amountInWords`; `gstTotals`, `supplyOf`, `recalcInvoice`; `invoiceNo`; data-only final bill helpers (Dickson's answer: in CP1): `canMakeInvoice`, `createInvoice`, `billedMap`, `refreshInvoice`, `issueInvoice`, `cancelInvoice`, `deleteInvoice`. `mergeStores` skips `seq == null`. `isQuote` added to `buildIndex`, `rateHistory`, `allDescriptions`, `dashboardItems`, `groupMembers`, `projectPending`. `js/app.js`: Settings card "GST & final bills" (rate, prefix, legal name, GSTIN with 15-character warning, studio state) and the copy-rates list skips final bills. No screens, PDF, `js/sync.js`, version, cache or `?v=` touched.
- **Checks run:** `node --check js/*.js` OK; `node tests/logic_test.js` 152 passed, 0 failed (92 old + 60 new); `node tests/screens_test.js` 45 PASS, ALL SCREENS PASSED. Drive simulation not run (no sync change; due at CP2).
- **Test it:** Settings → "GST & final bills" appears, shows 18, INV, Kerala, empty GSTIN and legal name; typing a GSTIN of the wrong length shows a warning after leaving the field.
- **Not done or changed from the brief:** (1) State list is from memory, not the official list: the GST/CBIC sites were blocked (Dickson chose "write from memory, mark to verify"). Code comment says TO VERIFY. (2) Supervision item title: "On-site supervision", plus " – heading" only when the heading is not the default "Supervision" (the spec was not exact). (3) Final bill helpers in CP1 rather than CP2, by Dickson's answer. (4) `createInvoice` takes the bank from the quote's own bank (`bankOf`), so the supervision bill keeps its account.
- **Needs Dickson:** nothing before CP2. The Desk should check the state list against the GST portal (or allow the host).
- **For the next chat:** CP2 can call the helpers directly; call `ensureGst(store.settings)` before reading `settings.gst`; call `touchP` after each helper (they set `updatedAt` themselves). Issue must sync first, then `issueInvoice`. The "changed since final bill" note is not built (screen part).

## Result (written by the Desk)
- 10 Dec 2026 16:20 IST — Desk re-run on a clean clone of c5bd0d8 (main is an ancestor): syntax OK, logic 152/0,
  screens 45 PASS: matches the report. GST state list checked against public lists (Tally, ClearTax, Zoho):
  all 37 codes match; 26 is right for the merged UT since Jan 2020. CBIC itself not reachable. Nothing for
  Dickson's phone at CP1 (GitHub Pages serves main only). CP2 card: T03.
