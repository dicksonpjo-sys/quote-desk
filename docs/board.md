# Board — now

Written by the Desk only, rewritten every session. Last written 10 Dec 2026 16:25 IST, first Desk session.

## Your next step

**Say yes at the Desk to checkpoint 2 (screens).** CP1 passed the Desk's re-run; there is nothing to test
on the phone yet. With the yes the Desk sends card `docs/tasks/T03-build-v1.8.0-cp2.md` to the Build chat.

For the next Desk:
- 10 Dec 2026 16:25 IST: Build CP1 reported (c5bd0d8, 16:18 IST). Desk re-run on a clean clone: syntax OK,
  logic 152/0, screens 45 PASS, main is an ancestor: matches. State list verified against public lists.
  Card T03 (CP2) written; waits for Dickson's yes, then message the Build chat with it.
- 10 Dec 2026 16:15 IST: Plan v1.8.0 reported (commit 0b6a4b6). The Desk checked its 13 readings against the
  code: all hold. Dickson said yes (16:13 IST) to joining the spec and to starting Build CP1. Spec merged into
  `main` (`docs/specs/v1.8.0-gst-bill.md`); open questions cleared; card T02 written; `Quote Desk · Build v1.8.0`
  started on the cheaper model from `main`. Plan chat to archive once its work is confirmed merged (it is).
  Before the release merge: tag `v1.7.1` at app commit `4b36c5d` and hand Dickson the zip (spec section 8).
- 10 Dec 2026 16:00 IST: Dickson said yes (15:59 IST) to starting the Plan chat and to merging the Desk pages
  into `main`. Both done: `main` is at the Desk setup; `Quote Desk · Plan v1.8.0` started on the stronger
  model, medium effort, from `main`. Next for the Desk: read its spec on `spec-v1.8.0` when it reports,
  confirm its readings with Dickson, then write the Build card.
- 10 Dec 2026 15:56 IST: the Desk method set up on branch `claude/happy-rubin-627o0q` (this session
  cannot push to `main`; one merge of that branch into `main` is needed, with Dickson's yes). Dickson's
  ask: final bill including GST (18% default, changeable in Settings) from a finalized quotation.
  Dickson's phasing (his words, 10 Dec): build on the live version as the base; go live only when tests
  pass; keep the current version as a backup file he can save; later the link to Studio Console.

## Waiting on you

1. Yes to CP2 (screens), at the Desk.
2. Before review row 1 of CP3: type the studio GSTIN and legal name in Settings → GST & final bills (never in the code).

## The chats

| Chat | State | Doing |
|---|---|---|
| `Quote Desk · Desk` | open | Start here, always. Screenshots and doubts go here too |
| `Quote Desk · Build v1.8.0` | open | CP1 done (card T02); CP2 (card T03) waits for Dickson's yes |

Archived: `Quote Desk · Plan v1.8.0` (spec joined 10 Dec 2026). Do not start work in an archived chat; ask the Desk.

## Where to see it

- Live app: https://dicksonpjo-sys.github.io/quote-desk/ (serves `main`; v1.7.1)
- Previews: a Build chat's branch can be checked locally with `python3 -m http.server 8080`; GitHub Pages
  serves only `main`. The Desk gives the exact steps at review time.

## Known fails

- (none; each entry carries Dickson's words and the date)

## Tasks

| Card | Chat | State |
|---|---|---|
| `T01-plan-v1.8.0-gst-bill` | `Quote Desk · Plan v1.8.0` | done; spec joined 10 Dec 2026 16:15 IST |
| `T02-build-v1.8.0-cp1` | `Quote Desk · Build v1.8.0` | done, re-run passed 16:25 IST |
| `T03-build-v1.8.0-cp2` | `Quote Desk · Build v1.8.0` | written, waiting for yes |

## Coming after that

CP2 (screens) and CP3 (PDF + release) of v1.8.0, each with Dickson's review; tag v1.7.1 + zip for Dickson; merge = live.
The full list is in `docs/build-plan.md`.
