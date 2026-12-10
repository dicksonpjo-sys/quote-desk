# T03 — Build v1.8.0, checkpoint 2: screens

Written by the Desk, 10 Dec 2026 16:20 IST, on Dickson's yes to CP2 (see board).

## Brief (written by the Desk)
- **Chat:** Quote Desk · Build v1.8.0 (same chat as CP1)            **Size:** medium
- **Branch:** `build-v1.8.0` (continue)
- **Do:** `docs/specs/v1.8.0-gst-bill.md`, checkpoint CP2 (section 9): start-screen card + Final Bills list; the
  quote page's final-bills card + "Make final bill" sheet (ticks, billed marks, option rule); the bill page
  (Draft edit, Refresh from quote, Issue after a sync, Cancel with reason, Delete draft); "changed since final
  bill" note; the clash note (2.3). Screens in words: section 4.
- **Also:** change the `GST_STATES` comment from "TO VERIFY" to "checked against public GST state code lists
  (Tally, ClearTax, Zoho), 10 Dec 2026; CBIC not reachable" — the Desk verified it.
- **Read:** the spec; `js/app.js` (routes, VIEWS, ACT handlers, `totalsCard`), `css/app.css`, `tests/screens_test.js`,
  `tests/drive_sim_test.py`.
- **Do not touch:** the PDF (CP3); `APP_VERSION`, `CACHE`, `?v=` (CP3); `main`; anything in Google Drive. Keep
  `js/sync.js` changes to what Issue-syncs-first strictly needs, if anything.
- **Stop and ask if:** the spec is silent on a screen point; never decide tax or billing rules alone.
- **Done when:** `node --check js/*.js` OK; screens tests of spec 6.2 added and passing (old 45 still pass);
  logic 152 still pass; the drive simulation (6.3, FINAL BILL TEST: `mergeStores` changed in CP1) passes;
  pushed; the Desk messaged with the numbers and 3 to 5 phone-size screenshots saved under `docs/specs/shots/`
  (start card, Make final bill sheet, bill page draft, bill page issued) so Dickson can see the screens before CP3.

## Report (written by the chat when it stops)
- **Status:** CP2 done, pushed on `build-v1.8.0`.
- **What was built:** `js/app.js`: third start card "Final Bills" (count + issued this year); Final Bills list (route `home` with kind `invoice`, search, no FAB, band with Issued / Drafts / Cancelled); quote page card "Final bills" at the end of the Quote tab and the supervision Bill tab (list of its bills, Make final bill, or the grey reason line); billed tags in "Totals & payments" ("in draft bill" / "billed · INV/…"); "changed since final bill INV/…" warning on the card; Make final bill sheet (ticks, billed ones unticked and tagged, live taxable total, Create draft); bill page (route `invoice`): header with number/status/date/from-quote link, Bill to (name, GSTIN, address, state), items with Change bills and Refresh from quote ("quote changed" tag on a stale line), GST rate, live totals with CGST/SGST or IGST, round off and words, PDF options (title, copy label, bank, signature), Issue / Delete draft / Cancel bill with a required reason, red clash note. Issued and Cancelled bills are fully locked (also in `applyBind`). Issue syncs first (`issueFlow`: wait for any sync, sync, re-find the bill, check it is still a Draft, number it, save, sync again). `GST_STATES` comment changed as the card said. `css/app.css`: Issued / Cancelled pills. `js/sync.js` untouched.
- **Checks run:** `node --check js/*.js` OK; logic 152 / 0; screens 60 PASS, ALL SCREENS PASSED (45 old + 15 new); drive simulation all sections PASSED including the new FINAL BILL TEST (Editor issues 001, owner issues 002 after syncing first, View only sees both and cannot issue, index has no final bills, PDF saves into the quote's folder). The PDF button is a greyed "PDF comes next" (Dickson's answer).
- **Test it:** Screenshots (synthetic quote and made-up GSTIN only): `docs/specs/shots/01-start-three-cards.png`, `02-make-final-bill-sheet.png`, `03-final-bill-draft.png`, `04-final-bill-issued.png`. On the phone: start screen shows a third card; an Approved quote shows Final bills → Make final bill.
- **Not done or changed from the brief:** Issue is allowed with an empty studio GSTIN, with a warning on the bill page and in the confirm text (I did not want to decide that tax rule; the Desk may want it blocked). Cancel needs a non-empty reason. A cancelled or issued bill cannot be deleted. The "changed since final bill" note shows on the Final bills card (not on each row), only for Issued bills; Drafts show a "quote changed" tag on the bill page instead.
- **Needs Dickson:** look at the four screenshots; decide whether Issue should be blocked while the studio GSTIN is empty.
- **For the next chat (CP3):** the PDF button on the bill page (`VIEWS.invoice` bottom bar) is a disabled placeholder; wire it to the new PDF builder, with `lastPdf` folder = the quote's folder and name `INV-26-27-001 <project>.pdf`. Draft and Cancelled PDFs need the DRAFT / CANCELLED marks. Version bump is still pending (`APP_VERSION`, `CACHE`, `?v=`).

## Result (written by the Desk)
-
