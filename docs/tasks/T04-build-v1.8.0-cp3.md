# T04 — Build v1.8.0, checkpoint 3: PDF and release prep

Written by the Desk, 10 Dec 2026 16:51 IST, on Dickson's yes to CP3 (pop-up, 10 Dec 2026 ~16:50 IST).

## Brief (written by the Desk)
- **Chat:** Quote Desk · Build v1.8.0 (same chat as CP1 and CP2)            **Size:** medium
- **Branch:** `build-v1.8.0` (continue). **First merge `origin/main` into it** (Desk pages only; the Desk's CP2
  re-run found main was not an ancestor).
- **Do:** `docs/specs/v1.8.0-gst-bill.md`, checkpoint CP3 (section 9): the TAX INVOICE PDF (section 4.6: draft,
  issued, cancelled, supervision), wired to the bill page's PDF button (now the grey "PDF comes next"), saved to
  the quote's folder as `INV-26-27-001 <project>.pdf` with `lastPdf`; DRAFT / CANCELLED marks. Then the release
  prep: `APP_VERSION` 1.8.0, `CACHE` in `sw.js`, every `?v=` in `index.html`; `docs/CHANGELOG.md` entry;
  `docs/FEATURES.md` new section; `CLAUDE.md` data model line (`kind: 'invoice'`) and current version.
- **Dickson's decision (10 Dec 2026 ~16:50 IST, pop-up to the Desk):** Issue is **blocked while the studio GSTIN in
  Settings is empty**. The Issue button is off, with one line saying to type the GSTIN in Settings → GST & final
  bills first. Drafts, editing and Delete draft still work. Replace the CP2 warning with this. Add a screens test
  (empty GSTIN: Issue off; GSTIN typed: Issue on) and keep the drive simulation's FINAL BILL TEST passing (give
  its studio a made-up GSTIN if it needs one).
- **Also:** screens 6.2 PDF part and every PDF layout at phone size with no errors.
- **Read:** the spec (4.6, 6, 7, 9); `js/pdf.js` (`buildProject`, the supervision bill), `js/app.js` (`VIEWS.invoice`,
  `issueFlow`), `js/sync.js` (PDF save path only), `tests/`.
- **Do not touch:** `main`; tags; anything in Google Drive or Google Cloud; `buildIndex` and the Studio Console
  files; no studio data (real GSTIN, bank numbers, client prices) in the repo.
- **Stop and ask if:** the spec is silent on a PDF point; never decide tax or billing rules alone.
- **Done when:** full check once: `node --check js/*.js` OK; logic all pass (152 or more); screens all pass (60 or
  more); drive simulation all sections pass; pushed; the Desk messaged (session `session_01SRrqnTi1DjmYMmHjfkpbGE`,
  not @parent) with the commit and the numbers, plus 3 or 4 PDF page images under `docs/specs/shots/` (issued
  intra-state, issued inter-state, draft, cancelled), made-up data only.

## Report (written by the chat when it stops)
- **Status:**
- **What was built:**
- **Checks run:**
- **Test it:**
- **Not done or changed from the brief:**
- **Needs Dickson:**
- **For the next chat:**

## Result (written by the Desk)
-
