# VishwaaFX Quote Desk — guide for Claude Code

Read this first in every session. It explains what the app is, how it is built, the rules that
must not break, and how to test and ship a change.

- **Owner:** Dickson P Jo (VishwaaFX, Kochi). Talks in short messages; wants to see what you are
  doing as you do it, and to approve anything that changes live data or goes live.
- **Live app:** https://dicksonpjo-sys.github.io/quote-desk/ (GitHub Pages, `main` branch, root folder)
- **Current version:** v1.8.0 (`APP_VERSION` in `js/data.js`)
- **Accounts:** studio data owner **vishwaafxacc@gmail.com**; extra users **vishwaafx@gmail.com** and
  **dicksonpjo@gmail.com** (both Editor). Dickson dictates by voice, so emails can arrive misspelt
  ("visualfx", "dixonpjo"); these three are the real ones.
- **Studio Console file format:** `docs/STUDIO_CONSOLE_INDEX.md` (Quote Desk → Studio Console) and
  `docs/STUDIO_CONSOLE_RECEIPTS.md` (Studio Console → Quote Desk, client payments, v1.7.0)
- **User guide:** `docs/FEATURES.md` · **Hosting and Google setup:** `SETUP.md` · **History:** `docs/CHANGELOG.md`

## The Desk method (since 10 Dec 2026)

Work is run through one front-door chat, **`Quote Desk · Desk`**, and single-job working chats driven by
task cards. Read these before any work, in this order:
0. `docs/board.md` — what is happening now and the one next step (written by the Desk chat)
0b. `docs/handoff.md` — standing state: live services, what is applied, parked items
0c. `docs/chats.md` — which chat you are and what it may do (long version: `docs/desk.md`);
   `docs/about-dickson.md` — how Dickson works
1. `docs/build-plan.md` — what we are building now, release by release, and where we are
2. `docs/open-questions.md` — things not decided yet. Never guess these; ask.
Then the project pages below (file map, data model, sync rules, release checklist).

### How to work with Dickson

- Dickson owns this repo and decides what gets built. He does not write code: plain words, the chats do the code.
- Say what you are about to do before doing it. Work one release of `docs/build-plan.md` at a time
  (large ones in checkpoints). Stop after each and tell Dickson how to test it on his phone.
- Ask decisions as click-through choices (the pop-up question tool) with a recommended option first.
  Before changing anything, ask every open point of your card in one pop-up, then work without stopping.
- Every time written for Dickson is in IST (UTC+5:30), read from the clock when written.
- Stay in your chat's job (`docs/chats.md`). If the work drifts, say so once and offer a copy-paste block for the Desk.
- **End every long reply with a recap block**, and nothing after it: **What happened** (at most three
  short lines), **What matters** (decisions, risks, anything failed or skipped; leave out if none),
  **Your next step** (one action and where to do it, or "Nothing needed from you"). `/recap` gives it
  for the whole chat. Replies of a line or two need no block.
- Before each task, say its token cost: small, medium or large.
- Nothing goes live (merge to `main`, anything in Google Drive or Google Cloud) without Dickson's yes.
  Merging to `main` IS going live: GitHub Pages serves it.
- A verified release: commit with a clear message, tick it in `docs/build-plan.md`, one dated line in `docs/build-log.md`.

## What it is

A phone-first quotation app that replaces the studio's Excel quotes. Plain HTML, CSS and JavaScript:
no framework, no build step, no server. It installs as a PWA, works offline, and syncs one JSON
file to Google Drive. PDFs are generated in the browser.

Two kinds of quote documents, and one made from them, chosen on the start screen:
1. **Project Quote** (`kind: 'quote'`) — numbered `VFX/26-27/001`
2. **On-Site Supervision bill** (`kind: 'supervision'`) — numbered `SUP/26-27/001`
3. **Final bill / Tax Invoice** (`kind: 'invoice'`, v1.8.0) — numbered `INV/26-27/001`, given at Issue; spec `docs/specs/v1.8.0-gst-bill.md`

## File map

| File | What it does |
|---|---|
| `index.html` | Shell. Loads every script with `?v=<version>`; bump these on each release. |
| `js/config.js` | Google OAuth Client ID, `VFXQ_DATA_OWNER` (studio account `vishwaafxacc@gmail.com`) and `VFXQ_PREVIOUS_OWNERS` (`vishwaafx@gmail.com`). |
| `js/data.js` | `APP_VERSION`, data model, default settings (company, banks, note blocks, templates), number formats, calculations, quote numbering, `mergeStores`, `buildIndex` (Studio Console file), `versionsOf` / `diffVersions` (Versions tab). |
| `tests/fixtures/sample.js` | Test-only quotes rebuilt from real PDFs (fixed ids `sample_*`). Not loaded by the app since v1.3.2: the repo and site are public. |
| `js/sync.js` | Google sign-in (OAuth token redirect flow) and every Drive call: shared studio file, merge, PDFs, versioned backups, sharing. |
| `js/pdf.js` | PDF builder (pdf-lib). Monochrome letterhead, summary page + breakdown pages, single page, supervision bill, project statement (`buildProject`, v1.6.0), page selection. |
| `js/app.js` | All screens, actions, PDF viewer (pdf.js), sync loop, restore, boot. |
| `css/app.css` | App styles: Studio Console graphite + green theme (v1.6.0), light + dark. The PDF does not use these. |
| `sw.js` | Service worker: offline cache. Bump `CACHE` name on each release. |
| `vendor/` | pdf-lib (PDF writing) and pdf.js (PDF preview), bundled so the app works offline. |
| `fonts/` | Manrope + JetBrains Mono woff2, latin (OFL), since v1.6.0 (Studio Console look). |
| `logo.png`, `logo_mono.png` | Colour logo (letterhead) and grey logo (PDF watermark). |

## Data model (stored in localStorage `vfxq.data.v2` and in Drive)

```
store = { schema: 1, settings, projects: [Project], meta }       // meta is per device, never uploaded
Project = { id, kind: 'quote'|'supervision', fy: '26-27', seq, rev, name, category, client, clientLabel,
            date, validDays, status, templateId, mode: 'batches'|'tiers', singlePage, signatoryId, bankId,
            blocks: [NoteBlock copy], sections: [Section], selectedTier, pdf: {title, copyLabel,
            showPayment, showGst, showMinutes, gstText, showSignature}, revisions: [], createdAt,
            updatedAt, deleted, studioId, lastPdf: {id, name, at}, groupId }   // studioId, lastPdf v1.4.0; groupId v1.5.0
Section = { id, name, summaryDesc, subtitle, lines: [Line], discountType: none|final|amount|percent,
            discount, durMode: sum|max|manual, durManual, pay: {status: Pending|Partial|Paid, received, date} }
Line    = { id, desc, type: 'rate'|'lump', sec, rate, amount, date }   // date used by supervision bills
Invoice = { id, kind: 'invoice', quoteId, quoteNo, fy, seq (null while Draft), status: Draft|Issued|Cancelled, date, buyer: {name, gstin, address, state},
            supply: intra|inter, gstRate, items: [{billId, title, amount}] (snapshot), totals: {taxable, cgst, sgst, igst, roundOff, grand},
            bankId, signatoryId, pdf, sections: [], blocks: [], revisions: [] }     // v1.8.0, a record inside store.projects
```
- **Final bills (v1.8.0):** a record in `projects` with `kind: 'invoice'` (so an old phone's merge keeps it). Every quote list must use `isQuote(p)`. Numbered at Issue after a sync (`issueFlow`); locked once issued; Cancel keeps the number. `settings.gst = {rate, gstin, legalName, state, invPrefix}` (use `ensureGst`); the studio GSTIN is typed in the app, never in the repo. The Studio Console index skips invoices. GST helpers in `js/data.js` (`gstTotals`, `inr2`, `amountInWords`, `createInvoice`, `issueInvoice`, `cancelInvoice`); PDF `QuotePDF.buildInvoice`.

- **Bill heading (v1.5.0):** `sec.name` IS the heading, used as typed in the app, the PDF summary line and
  the breakdown heading (`secTitle`). The position label **Initial Bill / Additional Bill A, B…**
  (`secLabel`, `billLetter`) is only the fallback when the heading is empty. `summaryDesc` is retired:
  `normalizeProject()` moves it into `name` on load, merge and restore (deterministic, no timestamp).
- **Project groups (v1.5.0):** `p.groupId` = id of the quote the group started from; grouped quotes keep
  their own numbers, PDFs and payments; the dashboard shows one card (`dashboardItems`, `groupName`).
- `tiers` mode = quality options (Premium / Standard); `selectedTier` = the option the client approved.
- Quote number: `prefix/fy/seq` + `-R1` for revisions. Indian financial year, restarts every April.
  Supervision has its own sequence and prefix.
- Money is shown in Indian format (`inr()` → 13,93,650). GST is a note only, never calculated.

## Sync rules (do not break)

- **One studio file:** `vishwaafx_quotes_data.json` in `My Drive/VishwaaFX Quotes/` of **vishwaafxacc@gmail.com**
  (since v1.3.0; before that vishwaafx@gmail.com, whose folders remain as an archive).
  Any other account (vishwaafx, dicksonpjo) uses the same file once the owner adds it in
  Settings → Who has access (Editor → mode `shared`, View only → mode `view`: download only, editing
  off). An account with no access is in mode `noaccess`: it works on the phone only and **never
  creates a data file or folder in its own Drive** (v1.3.1; before that it made a private copy).
  An old separate copy owned by the signed-in account is merged in once and renamed `merged_<date>_…`.
- **Access manager (v1.3.1):** `Drive.access()`, `grant(email, 'writer'|'reader')`, `revoke(email)`,
  owner only. Grant and revoke always act on BOTH the studio folder and the backups folder; revoke
  re-reads both to verify. Google Cloud test users cannot be added through the API, so the UI says to
  add them by hand (Google Auth Platform → Audience → Test users).
- **Sign-in lock (v1.3.2):** nothing renders until `unlocked()` (in `js/app.js`): a `vfxq.allowed`
  record for the signed-in account, set by `applyGate()` after a sync in mode owner/shared/view/move,
  valid 30 days. Mode `noaccess` clears it and wipes the local store. A new sign-in clears it first.
  This is a screen lock, not security: the code is public, so **never put studio data (bank numbers,
  client quotes, prices) in the repo**. The real protection is Drive permissions + Google test users.
- **Studio Console index (v1.4.0):** `quote_desk_index.json` beside the data file, built by
  `buildIndex()` on every sync in mode owner/shared, written only when it changed. Only the owner
  creates it; Editors overwrite it (ownership stays with the owner); view/noaccess never write it.
  Never put bank details in it. Changing its fields = update `docs/STUDIO_CONSOLE_INDEX.md` and tell Dickson
  (Studio Console reads it).
- **Studio Console receipts (v1.7.0):** `studio_console_receipts.json` is written by Studio Console in its own
  folder and only READ here (`readReceipts` in `js/sync.js`, before the data sync so the index has them).
  Kept in `store.meta.scReceipts` (per device, never uploaded); applied as an overlay by `setReceipts` /
  `payOf(p, sec)` / `projectReceived(p)` in `js/data.js`. A bill with receipts takes Studio Console's
  figures; one without keeps `sec.pay`; receipts without a known bill are unassigned (`looseReceipts`).
  Always read payments through `payOf` / `projectReceived`, never `sec.pay` directly.
- **Revisions:** `p.revisions[]` = `{rev, savedAt, total, data}` snapshots; section, line and note ids
  stay the same across versions, which is how Compare matches them. Do not regenerate those ids.
- **Merge, never overwrite blindly:** `mergeStores` keeps the newest `updatedAt` per project and per
  settings. Every edit must call `touchP(p)` or `touchS()` so its timestamp moves. Deletes are soft
  (`deleted: true`) so they sync.
- **Owner move (v1.3.0):** while the owner in `VFXQ_DATA_OWNER` has no data file but a
  `VFXQ_PREVIOUS_OWNERS` account does, the owner is in `move` mode (reads the old file, writes nothing,
  no backups) and everyone else keeps using the old file. `Drive.moveHere()` copies the data file, the
  studio folder (PDFs) and the backups folder, verifies, then renames the old file `moved_to_<user>_…`.
  It can be re-run: files already copied are skipped. Once a `moved_to_…` file from a previous owner
  exists the move counts as done: any later `vishwaafx_quotes_data.json` owned by a previous owner is a
  late copy, merged in and renamed `merged_…` by the owner, never shown as "not copied yet".
- **Restore = re-stamp:** "Replace everything" stamps restored records with now and soft-deletes the
  rest; otherwise the newer Drive copy would win the next merge (the bug fixed in v1.2).
- **Backups:** only the studio account writes them, into `My Drive/VishwaaFX Quotes Backups/<YYYY-MM>/`
  as `v0001_<date>_<HHMM>_<auto|manual>.json`. Automatic one: first sync after 9 PM, or a catch-up
  on the next open.
- **Scope:** `https://www.googleapis.com/auth/drive`. The Google Cloud project is in **Testing** mode;
  only listed test users can sign in (vishwaafx@gmail.com, dicksonpjo@gmail.com, vishwaafxacc@gmail.com).
  A blocked account comes back with `error=access_denied`; the app explains it.
- Token lasts one hour; the app refreshes it with a silent redirect. No secrets live in the repo:
  the OAuth Client ID is public by design.

## Google Cloud (project "VishwaaFX Quote Desk", id `vishwaafx-quote-desk`, owner vishwaafx@gmail.com)

- Google Drive API enabled.
- OAuth client "Quote Desk web": origin `https://dicksonpjo-sys.github.io`, redirect
  `https://dicksonpjo-sys.github.io/quote-desk/`.
- To test Drive from a computer, also add origin `http://localhost:8080` and redirect
  `http://localhost:8080/` to that client (Google Auth Platform → Clients). Ask Dickson first.

## Run and test

```bash
python3 -m http.server 8080          # then open http://localhost:8080
node --check js/*.js                 # syntax check before every commit
node tests/logic_test.js             # calculations, numbering, financial year, merge (no installs)
node tests/screens_test.js           # every screen + every PDF layout at phone size, no errors
python3 tests/drive_sim_test.py      # two-account Drive simulation + 9 PM backup checks (needs: pip install playwright; playwright install chromium)
```

In the Claude Code cloud container: Node Playwright is pre-installed. For the Python test run
`pip install playwright==<same version as node's>` and prefix the command with
`PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`.

`tests/drive_sim_test.py` fakes Google Drive and checks: private copy → owner file → sharing →
merge of the stray copy → backups visible to both → "Replace everything" restore → PDF save →
9 PM backups across devices → owner move from vishwaafx to vishwaafxacc (three accounts) →
old owner opening before it has access → access manager (add, change role, view only, remove from both folders) →
Studio Console index (owner creates, Editors update live, View only never writes, PDF link).
Set `SHOTS=<folder>` to save screenshots of the move screens.
Run it after any change to `js/sync.js`, `mergeStores` or restore.

## Release checklist

1. Bump `APP_VERSION` in `js/data.js`, `CACHE` in `sw.js`, and every `?v=` in `index.html`.
2. `node --check js/*.js` and run the simulation test.
3. Open the app locally; check the start screen, a quote, the PDF preview and Settings.
4. Add an entry to `docs/CHANGELOG.md`.
5. Show Dickson what changed and get his OK, then commit and push to `main`. GitHub Pages goes
   live in about a minute; phones pick it up on next open.

## Known issues / next up

- **Duplicate auto backups:** fixed in v1.2.1. Automatic backup names carry the day they cover;
  `autoBackupDay()` in `js/sync.js` reads both new names and the old wrongly-dated ones.
- PDFs saved while signed in as dicksonpjo are stored in the studio folder but owned by that account
  (Google personal accounts cannot transfer ownership automatically).
- Non-Latin text (Malayalam) prints as `?` in PDFs: the PDF uses Helvetica. Would need an embedded
  Unicode font (pdf-lib + fontkit).
- Ideas Dickson raised earlier: import shot/second breakdown from the VFX Edit Tool Kit CSV into quote lines.

## Roadmap agreed 23 Nov 2026 (one purpose per version)

- **v1.3.0 — Move studio data to vishwaafxacc@gmail.com. DONE, live 23 Nov 2026.** The move ran as
  vishwaafxacc: 12 quotes, 29 backups/PDFs copied; the old vishwaafx data file was renamed
  `moved_to_vishwaafxacc_2026-11-23_…`. A second `moved_to_…` file in the old folder comes from
  vishwaafx opening v1.3.0 before it had access (it made a new copy, which "Finish the move" then
  merged and renamed). Old vishwaafx folders are kept as an archive.
  Rollback (only if ever needed): set `VFXQ_DATA_OWNER` back to vishwaafx, empty `VFXQ_PREVIOUS_OWNERS`, rename the
  `moved_to_…` file back to `vishwaafx_quotes_data.json`.
  The PDF letterhead keeps vishwaafx@gmail.com as the studio email (Dickson's choice, 23 Nov 2026).
- **v1.3.1 — Access manager.** Settings → Who has access (owner only): list, Add (Editor / View only),
  Remove from both folders; read-only ownership line for other accounts; View only mode; fix for the
  old owner making a new data file after the move. Tests in `tests/drive_sim_test.py` ("ACCESS TEST").
- **v1.3.2 — Sign-in lock.** Only allowed accounts open the app; removed accounts are locked and wiped;
  bank numbers and sample quotes taken out of the public code.
- **v1.4.0 — Studio Console link + Versions + Clearer quote screen** (the planned 1.4, 1.5 and 1.6,
  combined at Dickson's request). Index format final: `docs/STUDIO_CONSOLE_INDEX.md`; one Studio project
  ID per quote, every bill listed under it; options report the approved one only. Studio Console
  prompt written: `docs/STUDIO_CONSOLE_PROMPT.md` (paste into a Studio Console chat; built there as
  v5.18 on top of the live Studio Console v5.17).
- **v1.5.0 — Bill headings + project groups + sort + compact UI** (25 Nov 2026). Studio Console follow-up
  prompt: `docs/STUDIO_CONSOLE_PROMPT_v1.5.md` (Approved / In Progress by default, groups, headings).
- **v1.6.0 — Project page + project PDF + Studio Console look** (25 Nov 2026). Route `group` (VIEWS.group),
  `QuotePDF.buildProject`; no change to the Studio Console file.
- **v1.7.0 — Payments from Studio Console** (25 Nov 2026). Prompt: `docs/STUDIO_CONSOLE_PROMPT_v1.7.md`.
- **Later ideas:** Malayalam in PDFs (embedded Unicode font), VFX Edit Tool Kit CSV import, private repo
  (needs GitHub Pro to keep Pages).
