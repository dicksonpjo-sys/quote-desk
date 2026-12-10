# Handoff — the project's standing state

Updated 10 Dec 2026. Only the Desk writes this file; under 25 lines. Now / next step: `docs/board.md`.

- **What this is:** A phone-first quotation app that replaces the studio's Excel quotes; now adding final bills with GST.
- **Rules now:** `CLAUDE.md` (project facts, sync rules, release checklist) and `docs/build-plan.md`.
- **Built and live:** v1.7.1 at https://dicksonpjo-sys.github.io/quote-desk/ (GitHub Pages serves `main`). History: `docs/CHANGELOG.md`.
- **Chats:** one front door, `Quote Desk · Desk`, with working chats under it (`docs/chats.md`, `docs/desk.md`).
  Every job has a task card in `docs/tasks/`. Only the Desk merges into `main`, and merging is going live.
- **Live services:** GitHub Pages (hosting, free). Google Drive of the studio account (data file, backups,
  PDFs, Studio Console index and receipts) through a Google Cloud OAuth client in Testing mode; no key is
  saved on any environment: Drive is reached only by Dickson signing in on his phone. Studio Console (another
  app) reads `quote_desk_index.json` and writes `studio_console_receipts.json`; a format change must be
  told to it (`docs/STUDIO_CONSOLE_INDEX.md`, `docs/STUDIO_CONSOLE_RECEIPTS.md`).
- **Running cost:** No paid services.
- **Real data:** live quotes exist in Drive. Tests use `tests/fixtures/sample.js` and a fake Drive only.
  Never put studio data (bank numbers, client prices) in the repo: it is public.
- **Rollback:** before v1.8.0 goes live, v1.7.1 is tagged and a zip of it handed to Dickson to keep.
- **Off on purpose / parked:** see "Later" in `docs/build-plan.md`.
- **Not in the repo:** secrets. The OAuth Client ID in `js/config.js` is public by design.
- **Tests:** `node --check js/*.js`; `node tests/logic_test.js`; `node tests/screens_test.js`;
  `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 tests/drive_sim_test.py` (after any change to sync, merge or restore).
