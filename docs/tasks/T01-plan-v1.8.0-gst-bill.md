# T01 — Plan v1.8.0: final bill with GST

Written by the Desk, 10 Dec 2026 15:56 IST, on Dickson's ask of 10 Dec 2026 ("final bill including GST
from a finalized quotation; 18% default, changeable in Settings"). Start waits for his yes.

## Brief (written by the Desk)
- **Chat:** Quote Desk · Plan v1.8.0            **Size:** medium
- **Branch:** `spec-v1.8.0`
- **Do:** write `docs/specs/v1.8.0-gst-bill.md`, the spec for release v1.8.0 in `docs/build-plan.md`. No app code.
- **Read:** `CLAUDE.md` (data model, sync rules, release checklist), `docs/open-questions.md`, `docs/FEATURES.md`,
  `docs/STUDIO_CONSOLE_INDEX.md`; in code only what you must: `createProject`, `quoteNo`, `nextSeq` and the
  calculations in `js/data.js`; the totals block and `buildSupervision` in `js/pdf.js` (search, do not read whole files).
- **The spec must hold:** (1) every open question of `docs/open-questions.md` closed with Dickson by pop-up,
  with his answer; (2) the data shape of a bill and how it points to its quote (new `kind` or new record),
  its numbering, and how it merges and syncs (`touchP`, soft delete, revisions untouched); (3) the Settings
  fields (GST rate default 18%, GSTIN and any others he chooses); (4) the bill screen and the PDF layout in
  words (what each line shows, where GST appears, rounding); (5) what the Studio Console index does or does
  not change; (6) the check targets: which tests to extend (`tests/logic_test.js` for GST maths and
  numbering, `tests/screens_test.js` for the new screens and PDF) and the drive simulation if sync changes;
  (7) Dickson's rows (about three) for his review on his phone; (8) the rollback: tag v1.7.1 and the zip
  for Dickson; (9) checkpoints, since the release is large; (10) a numbered list of the readings you took
  for the Desk to confirm.
- **Do not touch:** app code, `main`, anything in Google Drive or Google Cloud.
- **Stop and ask if:** any point would need a guess about tax rules or Dickson's billing practice. Ask, never assume.
- **Done when:** the spec is pushed on `spec-v1.8.0`, its readings listed, and the Desk messaged with the commit.

## Report (written by the chat when it stops)
- **Status:** done, 10 Dec 2026 16:00 IST (pop-ups) to the push below; branch `spec-v1.8.0`.
- **What was built:** `docs/specs/v1.8.0-gst-bill.md` — 16 decisions (D1–D16) closed with Dickson in 4 pop-up
  rounds; data shape (`kind: 'invoice'` record inside `projects`, number given at Issue), GST maths, Settings card,
  screens and PDF in words, index unchanged, check targets, 3 rows for Dickson, rollback, 3 checkpoints, 13 readings.
- **Checks run:** baseline only (no code changed): `node --check js/*.js` OK; `tests/logic_test.js` 92 passed,
  0 failed; `tests/screens_test.js` 45 PASS, ALL SCREENS PASSED. Drive simulation not run (no sync change here).
- **Test it:** nothing to test on the phone yet; read the decisions table (section 1) of the spec.
- **Not done or changed from the brief:** none. SAC code left out (Dickson did not pick it). `docs/open-questions.md`
  left as is for the Desk to clear (only the Desk moves answers).
- **Needs Dickson:** before review row 1, type the studio GSTIN and legal name in Settings (they never go in the code).
  Every phone must open the app once after release before the first bill is issued (spec 2.3).
- **For the next chat:** Build v1.8.0 in checkpoints CP1–CP3 (spec section 9). `mergeStores` changes, so the
  drive simulation is required in CP2 and CP3. The Build chat copies the GST state code list from the official
  source and names it in a comment. Tag `v1.7.1` does not exist yet: the Desk makes it before merge.

## Result (written by the Desk)
- 10 Dec 2026 16:15 IST — readings 1–13 checked against the code and hold; Dickson joined the spec (yes at 16:13 IST); merged into `main`.
