# Ghost AI Service Setup

Spirit Arc currently supports local project snapshots in the browser and AI generation through the in-app provider configuration. The next backend slices should move these local contracts to the approved Ghost AI-aligned services.

## Required Accounts

- Clerk: create a Next.js app, copy `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
- Liveblocks: create a project, copy `LIVEBLOCKS_SECRET_KEY`; use `ProjectSnapshot.roomId` as the future room id.
- Trigger.dev: create a project, copy `TRIGGER_SECRET_KEY` and `TRIGGER_PROJECT_ID`; use it for long-running diagram/spec jobs.
- Google AI Studio: create a Gemini API key for `GOOGLE_GENERATIVE_AI_API_KEY`.
- PostgreSQL: create a database with Neon, Supabase, Render, Railway, or another provider and copy `DATABASE_URL`.

## Current Local Contract

The browser project manager stores `ProjectSnapshot[]` under `spirit-arc-projects` in localStorage. Each snapshot has:

- `id`: stable project id derived from the project name and creation timestamp.
- `slug`: URL-safe project slug for future routes.
- `roomId`: Liveblocks-ready room id in the shape `spirit-arc-${projectId}`.
- `nodes`, `edges`, `reasoning`: current React Flow canvas state.
- `createdAt`, `updatedAt`: timestamps for sorting active projects.

## Next Backend Slice

Add Prisma models for `Project`, `ProjectSpec`, and `TaskRun`, then migrate local `ProjectSnapshot` fields into persistent records. After that, add Clerk-protected project routes and issue Liveblocks room tokens from the project `roomId`.
