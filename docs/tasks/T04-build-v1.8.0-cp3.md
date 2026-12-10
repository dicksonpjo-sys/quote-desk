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
- **Status:** CP3 done, pushed on `build-v1.8.0`. Release prep done (v1.8.0); not merged, not tagged.
- **What was built:** `QuotePDF.buildInvoice` in `js/pdf.js` (spec 4.6): TAX INVOICE title, copy label, Invoice no. / Date / Quote no.; Supplier and Billed to boxes (legal name, GSTIN, state with code, address, place of supply); project band; one row per quote bill; Taxable value, CGST/SGST or IGST with paise, Round off, black TOTAL, amount in words; bank box; signature; footer with the invoice number. Draft = "DRAFT" number and a diagonal DRAFT; Cancelled = diagonal CANCELLED and "Cancelled on <date>: <reason>" under the title. Long bills continue on a second page. Bill page PDF button (`ACT.invpdf`) opens the viewer; Issued/Cancelled PDFs save to the quote's folder as `INV-26-27-001 <project>.pdf` and set `lastPdf` on the bill (the quote is not touched); Draft PDFs are named `DRAFT …`, share/download only (Dickson's answer: no Drive for a draft, also blocked on Share). Issue is blocked while the studio GSTIN is empty (button off + one line; re-checked after the sync inside `issueFlow`); the CP2 warning is gone. Release prep: `APP_VERSION` 1.8.0, `CACHE` `quote-desk-v1.8.0`, every `?v=` in `index.html`; `docs/CHANGELOG.md`, `docs/FEATURES.md` (section 4b), `CLAUDE.md` (version, data model, final bills rule).
- **Checks run:** `node --check js/*.js` OK; logic 152 / 0; screens 74 PASS, ALL SCREENS PASSED (60 + GSTIN gate 2 + PDF variants 6 + viewer/draft/name checks); drive simulation all sections PASSED with FINAL BILL TEST (the owner now types a made-up GSTIN first). PDF layouts built with no error: draft, issued same state, issued other state, cancelled, supervision, long (2 pages); existing quote and supervision PDFs still build.
- **Test it:** screenshots (made-up data) in `docs/specs/shots/`: `05-pdf-cancelled`, `06-pdf-draft`, `07-pdf-issued-same-state`, `08-pdf-issued-other-state`, plus the four CP2 screens. Spec section 7 rows are ready for Dickson on a phone after the Desk's re-run.
- **Not done or changed from the brief:** Dickson's answer to my pop-up: a client with no state chosen is allowed and treated as another state (IGST), Place of supply prints a dash. Tag `v1.7.1`, the zip and the merge are the Desk's (spec 8). The sw.js comment that names v1.7.1 is history and left alone.
- **Needs Dickson:** before row 1 of his test, type the studio GSTIN and legal name in Settings → GST & final bills (Issue stays off until then). Every phone should open the new version once before the first bill is issued (spec 2.3).
- **For the next chat / the Desk:** nothing left to build in v1.8.0. Remaining: re-run, tag `v1.7.1` at `4b36c5d`, zip, Dickson's rows, then merge to `main` with his yes.

## Result (written by the Desk)
-
