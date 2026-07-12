---
name: REPs approval-gate pattern
description: How access control for gated/training platforms should layer app state on top of Clerk auth, and why owner assignment is env-driven.
---

# Approval-gate pattern on top of Clerk

For invite-only or approval-gated products, do not try to block sign-in at the Clerk layer.
Let Clerk authenticate anyone; gate access in the app layer instead:

- A local `users` table (keyed by Clerk user ID) is the source of truth for app-specific state:
  `role` (`user`/`admin`), `status` (`pending`/`approved`/`rejected`), `contractAccepted`.
- The local row is just-in-time provisioned the first time a user hits an authenticated
  endpoint (e.g. `GET /api/me`), not at Clerk sign-up time.
- The frontend always routes signed-in users to one authenticated home route, then branches
  UI based on `status`/`contractAccepted` (pending screen / rejected screen / legal modal /
  real app) — there's no separate backend route per state.

**Why:** Clerk doesn't have a native "pending approval" concept, and trying to bolt one onto
its own sign-in flow is brittle. Doing the gating in application code is simpler, fully
under our control, and still satisfies "user cannot use the product until approved" — they can
authenticate, they just see a waiting screen instead of the product.

**How to apply:** For the owner/first-admin account, compare the Clerk primary email against
an `ADMIN_EMAIL` env var at JIT-provisioning time; auto-set `role = admin`, `status = approved`
for that one match. Do not hardcode the owner email in source — keep it as a shared env var so
it can be rotated without a code change.
