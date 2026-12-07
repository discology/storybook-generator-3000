# Validation: PRs #26–#31 (combined at 47ce965)

Tested 2026-12-05 in an isolated worktree (`/private/tmp/vambie-review-20261205`), with its own scratch SQLite database, ports 54102/54174, and the OpenAI, Gemini and Twilio keys blanked. The real `prisma/dev.db` and production were not touched.

What this tests: the combined state after #31, with no later commits (#32, VSB-152, VSB-153). It does not test each PR on its own diff.

## Checks run

| Check | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `npm run build` | pass (warning: 753 kB main chunk, already present) |
| `npm run check:motion` | pass, 0 violations in 84 files |
| `npm test` | 30 of 30 pass |
| `npm run measure:home` (150 chapters × 10 pages, 1,000 memories) | 894 KB; p50 34 ms, p99 54 ms on a dev Mac |
| One data export, end to end (an open item from #29) | ready in about 5 s; 1,652 files, 254 MB; download is 200 with a session and 401 without |
| Phone pass at 390 × 844 (headless Chrome, synthetic family) | 11 screens captured, no page errors |

## Findings

1. **Reader: the "Next page" button runs off the screen at 390 px** (it measures x 290–443 on a 390 px screen). From #26's reader footer. It is still unfixed on `main`: #32 only changed sheet z-index. See `screenshots/pr26-reader.png`.
2. **Admin pages don't fit a phone**: the sidebar stays fixed, and the Costs filters wrap one word per line. That may be acceptable if admin is desktop-only. The desktop captures are `*-desktop.png`.
3. **The relative's referral prompt is not captured.** It shows at the end of a relative's chapter, and the synthetic family has no relative signed in. The referral flow is covered by the HTTP test "a family's referral link credits the family that starts from it".

## Per PR

| PR | Evidence |
| --- | --- |
| #26 mobile polish | recorder, reader, memory-delete screenshots; motion lint; finding 1 |
| #27 home crash and indexes | large-family home and book screenshots; home test; measure:home |
| #28 Express 5 | test suite (402/401/500 paths), export run; no visual change to show |
| #29 | an issue (infra handoff), not a PR. Its "click through on Express 5" and "run one export" items are done locally |
| #30 plans, credits, referrals | paywall home line screenshot; 12 entitlement tests; HTTP 402 test |
| #31 caps, funnel, models | admin Costs and Overview (desktop); caps, funnel and model tests |

## Not done (needs production or Genesis)
- Timing the 7-index migration on a copy of the production DB, a deploy, the WAL check on Fly, and staging load numbers.
