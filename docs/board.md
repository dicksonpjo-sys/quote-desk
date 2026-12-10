# Board — now

Written by the Desk only, rewritten every session. Last written 10 Dec 2026 16:00 IST, first Desk session.

## Your next step

**Open the chat `Quote Desk · Plan v1.8.0` and answer its pop-ups.** It writes the spec for the GST
final bill from card `docs/tasks/T01-plan-v1.8.0-gst-bill.md`. When it is done it messages the Desk;
then come back here.

For the next Desk:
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

1. The Plan chat's pop-ups (bill numbering, GST breakdown, fields, what a bill covers, revise rules, Studio Console).

## The chats

| Chat | State | Doing |
|---|---|---|
| `Quote Desk · Desk` | open | Start here, always. Screenshots and doubts go here too |
| `Quote Desk · Plan v1.8.0` | open | Writing the v1.8.0 spec (card T01) on `spec-v1.8.0`; waits on Dickson's pop-ups |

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
| `T01-plan-v1.8.0-gst-bill` | `Quote Desk · Plan v1.8.0` | started 10 Dec 2026 15:59 IST |

## Coming after that

Build v1.8.0 from the spec; Dickson's review on his phone; backup of v1.7.1 handed over; merge = live.
The full list is in `docs/build-plan.md`.
