# Build plan

Started 10 Dec 2026. Once Dickson approves the release list, it changes only with his yes.

## Shipped

- v1.3.0 … v1.7.1 (before the Desk method). See `docs/CHANGELOG.md`.

## Where we are

- [ ] v1.8.0 — Final bill with GST. Spec joined 10 Dec 2026: `docs/specs/v1.8.0-gst-bill.md`. CP1 building; CP2, CP3 to come.

## How a release works

1. If the release has screens or rules to settle, the Plan chat works them out first and Dickson
   approves them on his phone.
2. The Build chat builds that release on its own branch and runs the project's checks
   (`node --check`, `tests/logic_test.js`, `tests/screens_test.js`, `tests/drive_sim_test.py` when sync changes).
3. Dickson tests on his phone and tells the Desk. Fixes, then the Desk merges.
4. Merging into `main` is going live (GitHub Pages). Anything in Google Drive or Google Cloud is done only after asking Dickson.
5. One release at a time. New ideas during a release are parked under "Later" in this file.
6. A large release is built in checkpoints. The Build chat stops at each one, pushes, and Dickson
   tests before the next begins.
7. When a release ships, add it to "Shipped" above and to `docs/CHANGELOG.md`.

Sizes are token cost for the Build chat: small, medium, large. No calendar dates are promised.

## Releases

### v1.8.0 — Final bill with GST   · size: large (built in checkpoints)
Dickson's ask (10 Dec 2026): "once the quotation has been finalized, we will be translating it to the
actual final bill including GST details. GST is normally 18%; a setting where we can change it, 18% default."
- From a finalized (approved) quote, make a final bill that carries the quote's figures plus GST.
- GST rate 18% by default, changeable in Settings; the bill shows the taxable amount, the GST and the grand total.
- The bill has its own PDF (letterhead, GST details) and is saved and synced like a quote.
- The quote stays untouched; the bill is a document of its own that points back to the quote.
- The Plan chat settles the open questions (`docs/open-questions.md`) with Dickson before any code.
- Before it goes live: v1.7.1 tagged and a backup zip handed to Dickson (his words: "keep version 1 as a backup").
- **Done when:** on his phone Dickson opens an approved quote, makes its final bill, sees the GST and
  total right, and the PDF shows the GST details; the existing quotes, PDFs and sync behave as before.

## Later (parked ideas, not promised)

- Link the final bill to Studio Console (Dickson, 10 Dec 2026: "later linked to VFX console").
- Maybe change where the app lives / how it is hosted (Dickson, 10 Dec 2026), after v1.8.0 is settled.
- Malayalam in PDFs (embedded Unicode font); VFX Edit Tool Kit CSV import; private repo (needs GitHub Pro).
