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
- **Status:**
- **What was built:**
- **Checks run:**
- **Test it:**
- **Not done or changed from the brief:**
- **Needs Dickson:**
- **For the next chat:**

## Result (written by the Desk)
-
