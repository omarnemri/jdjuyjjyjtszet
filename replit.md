# REPs — Recon & Exploitation Platform

## Overview
REPs is a private, invite-gated cyber security training platform. Users register, wait for
owner approval, accept a mandatory legal liability contract, then get access to a simulated
terminal (ping/nslookup/whois/nmap-style commands) for training. Every command is permanently
logged (timestamp, user, exact command, IP address) for forensic/legal evidence. The owner has
a private admin dashboard to approve/reject pending accounts and review the full forensic log.

## Architecture
- **Frontend**: `artifacts/reps` — React + Vite, Tailwind, wouter routing, Clerk auth,
  `@xterm/xterm` terminal UI. Dark "2am SOC" visual identity (obsidian base, red accent).
- **Backend**: `artifacts/api-server` — Express 5, Clerk server middleware, Drizzle ORM.
- **Auth**: Replit-managed Clerk. Our own `users` table (in `lib/db`) stores app-specific state
  (`role`, `status`, `contractAccepted`) keyed by Clerk user ID; local records are
  just-in-time provisioned on first authenticated `/api/me` call.
- **Owner/admin**: the email in the `ADMIN_EMAIL` shared env var is auto-approved and assigned
  `role = admin` the first time it signs in. Everyone else starts `status = pending`.
- **Terminal commands are simulated, never executed** — `runSimulatedCommand` in
  `artifacts/api-server/src/lib/terminalSimulator.ts` generates deterministic, realistic-looking
  output for ping/nslookup/whois/nmap. No real network scanning ever happens server-side.

## Running
Three workflows serve the three artifacts and start automatically: `artifacts/reps: web` (frontend, `/`), `artifacts/api-server: API Server` (backend, `/api`), and `artifacts/mockup-sandbox: Component Preview Server` (canvas previews, `/__mockup`). Database schema is managed by `pnpm --filter @workspace/db run push` (drizzle-kit push).

Note: despite the "Auth" section above referencing Clerk, the current code implements auth with a custom bcrypt password hash + server-side session table (`lib/db`, `artifacts/api-server/src/lib/auth.ts`) — no Clerk integration is wired up yet. Treat the Clerk description as the intended target, not the current state.

## User preferences
None recorded yet beyond what's captured in the architecture above.
