# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

# Supabase setup
 
This project uses two Supabase projects (free tier):
 
| Project   | Purpose                                | Applied by                                   |
| --------- | -------------------------------------- | -------------------------------------------- |
| `AirplaneCalendar`       | Production                             | GitHub Action on merge to `main`             |
| `AirplaneCalendarPreview`| Preview / development, used by Vercel previews | GitHub Action on every PR into `main` (when migrations changed), or `pnpm db:push` locally |
 
The schema lives in SQL migration files under `supabase/migrations/`. The Supabase CLI applies them and tracks what has already run.
 
## Prerequisites
 
- Node.js and [pnpm](https://pnpm.io)
- Supabase CLI, installed as a dev dependency (`pnpm install` is enough, run it with `pnpm supabase ...`)
- Access to the `AirplaneCalendarPreview` Supabase project and its database password
 
## One-time local setup
 
1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Log in to Supabase:
   ```bash
   pnpm supabase login
   ```
3. Link the CLI to the **AirplaneCalendarPreview** project (find the project ref in the dashboard URL or under **Project Settings -> General**):
   ```bash
   pnpm supabase link --project-ref <airplanecalendarpreview-project-ref>
   ```
   Enter the database password when asked. The link is stored in `supabase/.temp/` (gitignored).
 
> **Important:** keep the local link pointed at **AirplaneCalendarPreview**. The `db:*` scripts below act on whichever project is linked, so linking to production would make `pnpm db:push` hit production. Production migrations are applied by CI only.
 
## pnpm scripts
 
| Script                      | What it does                                                    |
| --------------------------- | --------------------------------------------------------------- |
| `pnpm db:migrate <name>`    | Creates a new empty migration file `supabase/migrations/<timestamp>_<name>.sql` |
| `pnpm db:push`              | Applies pending migration files to the linked project (AirplaneCalendarPreview) |
| `pnpm db:types`             | Regenerates `lib/supabase/database.types.ts` from the linked DB    |
 
```json
{
  "scripts": {
    "db:migrate": "supabase migration new",
    "db:push": "supabase db push --remote",
    "db:types": "supabase gen types typescript --remote --schema public > src/types/database.types.ts"
  }
}
```
 
## Making a schema change
 
1. Create a migration file:
   ```bash
   pnpm db:migrate create_pilots
   ```
2. Write plain SQL in the generated file, e.g.:
   ```sql
   create table public.pilot (
     id uuid primary key default gen_random_uuid(),
     created_at timestamptz not null default now(),
     name text not null
   );
 
   create unique index pilot_name_lower_key on public.pilot (lower(name));
 
   alter table public.pilot enable row level security;
   ```
3. Apply it to AirplaneCalendarPreview (not crucial, CI applies it too, but necessary if you depend on types generation...):
   ```bash
   pnpm db:push
   ```
4. Regenerate the TypeScript types:
   ```bash
   pnpm db:types
   ```
5. Commit the migration file **and** the updated `lib/supabase/database.types.ts` together.
6. Open a PR into `main`. CI applies the migration to AirplaneCalendarPreview and Vercel builds a preview deployment.
7. After merging, CI applies the migration to production DB (`AirplaneCalendar`).
 
### Migration rules
 
- **Never edit a migration that has already been applied** to any database. Add a new migration instead. (Editing is fine only while a migration has never succeeded anywhere.)
- Migrations only go forward. To undo something, write a new migration that reverses it.
- Keep migrations **backwards-compatible**: Vercel and the migration workflow run in parallel on merge, so new code may briefly run before its migration finishes. Add columns/tables first, and remove or rename things in a later deploy.
- **Make all schema changes through migration files, not the dashboard, otherwise the dashboard and the repo drift apart. If something was created in the dashboard, capture it with `pnpm supabase db pull`.**
 
## Using the generated types
 
```ts
import { createClient } from '@supabase/supabase-js'
import type { Database, Tables, TablesInsert } from './database.types'
 
const supabase = createClient<Database>(url, key)
 
type Pilot = Tables<'pilots'>
type NewPilot = TablesInsert<'pilots'>
```
 
The types only describe what the database returns. Validate external input (forms, API requests) separately, e.g. with Zod.
 
## CI (GitHub Actions)
 
| Workflow                                   | Trigger                          | Target     | Secret                                   |
| ------------------------------------------ | -------------------------------- | ---------- | ---------------------------------------- |
| `.github/workflows/preview-db-migrate.yml` | PR into `main`                   | `AirplaneCalendarPreview` | `SUPABASE_PREVIEW_DB_CONNECTION_STRING`  |
| `.github/workflows/prod-db-migrate.yml`    | Push to `main` (and manual run)  | `AirplaneCalendar`        | `SUPABASE_PROD_DB_CONNECTION_STRING`     |
 
- The preview workflow always runs (so it can be a required status check) but skips the migration steps when nothing under `supabase/migrations/` changed in the PR.
- The prod workflow uses the `production` GitHub Environment. Add yourself under **Settings -> Environments -> production -> Required reviewers** to require a manual approval before production migrations run.
- Add `Migrate preview DB` and the Vercel check as required status checks in the `main` ruleset.
 
### Connection strings
 
GitHub runners have no IPv6, and Supabase's direct connection (`db.<ref>.supabase.co`) is IPv6-only on the free tier. Use the **Session pooler** string instead:
 
1. Dashboard -> project -> **Connect** -> **Session pooler**
2. It looks like `postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres`
3. Use port **5432** (session mode), not 6543.
4. URL-encode special characters in the password (`@`, `/`, `#`, ...).
 
Store each string as a GitHub secret (**Settings -> Secrets and variables -> Actions**). Never commit them or expose them as `NEXT_PUBLIC_*` variables.
 
If `pnpm db:push` fails locally with `ECONNREFUSED` on an IPv6 address, run the push with the pooler string directly:
 
```bash
pnpm supabase db push --remote="<session pooler string>"
```
 
## Troubleshooting
 
| Symptom | Cause / fix |
| ------- | ----------- |
| `ECONNREFUSED` to an IPv6 address (`2a05:...`) | Direct connection string used. Switch to the Session pooler string. |
| `remote migration versions not found in local migrations directory` | The DB has migrations this branch lacks (shared preview DB). Rebase/merge `main` or the other branch first. |
| `there is no unique or exclusion constraint matching the ON CONFLICT specification` | The `ON CONFLICT` target doesn't match an existing unique constraint/index. Match the index expression exactly. |
| `database.types.ts` unreadable / garbled on Windows | Generated by Windows PowerShell 5.1 (UTF-16). Run it via `pnpm db:types` or use PowerShell 7. |
| `pnpm db:types` fails to write the file | `src/types/` folder doesn't exist. Create it. |
 