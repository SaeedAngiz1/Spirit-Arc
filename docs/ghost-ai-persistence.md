# Ghost AI persistence foundation

This slice adds the PostgreSQL data model required for Ghost AI-style projects,
shared rooms, saved canvas state, generated specifications, and background job
tracking.

## Database setup

1. Create a PostgreSQL database with Neon, Supabase, Render, Railway, or another
   PostgreSQL provider.
2. Copy `.env.example` to `.env.local`.
3. Set `DATABASE_URL` to the provider's pooled application connection string.
   If the provider requires a non-pooled connection for migrations, set
   `DIRECT_URL` to that direct connection string.
4. Generate the typed client:

   ```bash
   npm run db:generate
   ```

5. Apply migrations in development:

   ```bash
   npm run db:migrate
   ```

6. Apply committed migrations in CI or production:

   ```bash
   npm run db:deploy
   ```

The application does not connect to PostgreSQL during `npm run build`.
`getPrisma()` validates `DATABASE_URL` only when a server-side feature requests
persistent data.

## Model responsibilities

- `Project` owns the stable slug, globally unique Liveblocks-ready `roomId`, and
  versioned React Flow canvas JSON.
- `ProjectMember` records editor/viewer access for future Clerk-protected sharing.
- `ProjectSpec` stores multiple Markdown specifications and generation status.
- `TaskRun` tracks Trigger.dev diagram/spec jobs, retries, failures, and provider
  run identifiers.

## Next integration slice

Add Clerk-protected project routes that use `getPrisma()`, create collision-safe
slugs and room IDs, and migrate the browser-only project snapshots into
PostgreSQL. Liveblocks room token issuance can then authorize against `ownerId`
and `ProjectMember`.
