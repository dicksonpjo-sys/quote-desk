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
- **Status:**
- **What was built:**
- **Checks run:**
- **Test it:**
- **Not done or changed from the brief:**
- **Needs Dickson:**
- **For the next chat:**

## Result (written by the Desk)
-
