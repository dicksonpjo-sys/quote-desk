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
- **Status:**
- **What was built:**
- **Checks run:**
- **Test it:**
- **Not done or changed from the brief:**
- **Needs Dickson:**
- **For the next chat:**

## Result (written by the Desk)
-
