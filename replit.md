# Suragiri Holiday

Vehicle rental web app for Suragiri Holiday — a tempo traveller and bus rental business based in Kinnigoli, Mangalore.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/suragiri-holiday run dev` — run the frontend (port 23398)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + wouter + Framer Motion
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/` — Drizzle schema: `vehicles.ts`, `drivers.ts`, `bookings.ts`
- `artifacts/api-server/src/routes/` — Express route handlers per resource
- `artifacts/suragiri-holiday/src/` — React frontend
- `lib/api-client-react/src/generated/` — Generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — Generated Zod schemas for server validation (do not edit)

## Architecture decisions

- OpenAPI-first: all API contracts defined in `openapi.yaml`, hooks and validators generated from it via Orval
- Fare engine is server-side: peak season detection (weekends + specific months), distance charges, and per-day base price all computed in `/api/fare-estimate`
- No external map API needed: contact and home pages use a Google Maps iframe embed (no key required)
- Admin dashboard is unauthenticated for now — all admin actions on `/admin` route
- Vehicle photos stored as string arrays in PostgreSQL (URL references)

## Product

- **Homepage**: Hero section, fleet highlights, testimonials, contact section with Google Map embed
- **Fleet page**: Browse all vehicles with filters (type, AC), pricing per km
- **Book page**: Step-by-step form with live fare estimate panel (debounced)
- **My Bookings**: Customer booking history with status badges
- **Admin Dashboard**: KPI cards, revenue chart, fleet/driver/booking management
- **Contact page**: Click-to-call, WhatsApp links, embedded map

## Business details

- Business: Suragiri Holiday
- Location: Kinnigoli, Mangalore
- Phones: 9845365082, 8105160620, +917760895027

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After changing `lib/db/src/schema/`, run `pnpm run typecheck:libs` before typechecking artifacts — stale lib declarations cause false TS2305 errors
- After any OpenAPI spec change, run codegen before using updated types in frontend or backend
- The API server bundles with esbuild; `__dirname` points to `dist/`, not `src/`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
