# Board — now

Written by the Desk only, rewritten every session. Last written 10 Dec 2026 15:56 IST, first Desk session.

## Your next step

**Say yes to starting the Plan chat for v1.8.0 (final bill with GST).** The Desk then starts
`Quote Desk · Plan v1.8.0` with card `docs/tasks/T01-plan-v1.8.0-gst-bill.md`. It will ask you the
open questions (bill numbering, GST breakdown, GSTIN fields, what a bill covers) as pop-ups and write the spec.

For the next Desk:
- 10 Dec 2026 15:56 IST: the Desk method set up on branch `claude/happy-rubin-627o0q` (this session
  cannot push to `main`; one merge of that branch into `main` is needed, with Dickson's yes). Dickson's
  ask: final bill including GST (18% default, changeable in Settings) from a finalized quotation.
  Dickson's phasing (his words, 10 Dec): build on the live version as the base; go live only when tests
  pass; keep the current version as a backup file he can save; later the link to Studio Console.

## Waiting on you

1. Yes to start `Quote Desk · Plan v1.8.0` (size: medium).
2. Yes to merge the Desk pages (this branch) into `main`. Only docs change; the app is untouched.

## The chats

| Chat | State | Doing |
|---|---|---|
| `Quote Desk · Desk` | open | Start here, always. Screenshots and doubts go here too |

Archived: none yet. Do not start work in an archived chat; ask the Desk.

## Where to see it

- Live app: https://dicksonpjo-sys.github.io/quote-desk/ (serves `main`; v1.7.1)
- Previews: a Build chat's branch can be checked locally with `python3 -m http.server 8080`; GitHub Pages
  serves only `main`. The Desk gives the exact steps at review time.

## Known fails

- (none; each entry carries Dickson's words and the date)

## Tasks

| Card | Chat | State |
|---|---|---|
| `T01-plan-v1.8.0-gst-bill` | `Quote Desk · Plan v1.8.0` | written, waiting for yes to start |

## Coming after that

Build v1.8.0 from the spec; Dickson's review on his phone; backup of v1.7.1 handed over; merge = live.
The full list is in `docs/build-plan.md`.
