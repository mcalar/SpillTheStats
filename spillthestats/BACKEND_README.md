# SpillTheStats backend

The backend is a Vercel serverless API in this Vite application. It reads Riot match history for LAN accounts, produces playstyle and champion recommendations, and stores the latest compact result in Supabase. It does not create user accounts or store raw match payloads.

## Requirements

- Node.js 20 or newer
- A Riot API key
- A Supabase project
- Vercel CLI for local API development

## Setup

1. Install dependencies with `npm install`.
2. Set Vercel's project Root Directory to `spillthestats`.
3. In the Supabase SQL editor, run [`supabase/schema.sql`](./supabase/schema.sql).
4. Configure the following server environment variables in `.env.local` for local work and in Vercel for deployment:

   ```text
   RIOT_API_KEY=
   SUPABASE_URL=
   SUPABASE_SERVICE_ROLE_KEY=
   DDRAGON_LOCALE=en_US
   COOLDOWN_SECONDS=30
   MATCH_COUNT=20
   ```

   Keep the Riot API key and Supabase service-role key server-side. Do not expose them through `VITE_` variables or import them from `src/`.
5. Generate the committed Data Dragon snapshots with `npm run build:data`. The command retains existing generated data and exits successfully if Data Dragon is unreachable.
6. Run the Vercel development server with `vercel dev`. The regular Vite dev server does not execute the serverless functions.

The production build runs `build:data` automatically before Vite's normal build. Data Dragon output is stored under `api/_data/`; editable champion overrides and rune templates live in `api/_data/overrides/`.

## API

- `GET /api/health` returns the current static-data patch.
- `GET /api/analysis?riotId=GameName%23TAG` returns the saved result without calling Riot.
- `POST /api/analysis` with `{"riotId":"GameName#TAG"}` analyzes a Riot ID. Send `"remake":true` to request a new analysis after the configured cooldown.

Responses and error codes are defined in [`shared/analysis.types.ts`](./shared/analysis.types.ts). Supabase is only accessed with the service-role key from `api/`.

## Checks

```sh
npm run build:data
npm run test:backend
npx tsc -p api --noEmit
npm run lint
```

`npm run build` additionally validates and bundles the frontend.
