# Draft: R2 object storage acceptance criteria (#16), for Genesis to confirm

Pricing checked 2026-12-05 at developers.cloudflare.com/r2/pricing: Standard storage $0.015 per GB-month (10 GB free), Class A $4.50 per million, Class B $0.36 per million, no egress charge.

These are proposed criteria. I didn't find an existing R2 draft, so this is new and still needs Genesis's approval.

1. Page pictures, character art and prompt art are stored in R2. Recordings, exports and reference photos stay private, as `server/uploadAccess.ts` has them today.
2. Family files are served only to members and admins, through short-lived signed links or the app. There is never a public bucket URL for family content.
3. Every existing file under `uploads/` is copied over and checked by count and checksum before the app reads from R2. The local copy stays until that check passes.
4. Deleting a memory or an account deletes its R2 objects too, and a test covers it.
5. A development copy uses its own bucket or local disk, never the production bucket.
6. Before sign-off, measure the real average picture size on production. #29 flags the 450 KB figure as an assumption. Then confirm the monthly cost estimate.
