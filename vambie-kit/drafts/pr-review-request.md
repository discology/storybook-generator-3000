# Draft for Morgan to send: PR review request to Genesis

Hi Genesis,

Could you review PRs #26, #27, #28, #30 and #31 before the next deploy? I tested them together in an isolated copy: typecheck, build and all 30 tests pass. A home screen for a family with 150 chapters loads in 34 ms (894 KB, down from 2.4 MB). One full data export also ran cleanly.

Phone screenshots and test notes are attached (`review/screenshots/`, `review/validation.md`).

One bug to fix before release: in the reader, the "Next page" button runs off the right edge on a 390 px phone. It's still on main.

Decisions I need from you:
1. Ship all five together, or hold any of them?
2. Is the admin panel desktop-only? It doesn't fit a phone today.
3. OK to time the index migration on a copy of the production database before deploying off-hours?

I won't deploy until you say "push it".

Morgan
