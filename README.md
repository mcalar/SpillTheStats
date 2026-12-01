# SpillTheStats

[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap_5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![Riot Games API](https://img.shields.io/badge/Riot_Games_API-D32936?style=for-the-badge&logo=riotgames&logoColor=white)](https://developer.riotgames.com/)

[![Architecture](https://img.shields.io/badge/Architecture-JAMstack-FF6B6B?style=flat-square)]()
[![Serverless](https://img.shields.io/badge/Backend-Serverless-6C63FF?style=flat-square)]()
[![Region](https://img.shields.io/badge/Region-LAN-00A86B?style=flat-square)]()

## Technical overview

SpillTheStats is a React, TypeScript, and Vite frontend backed by Vercel serverless functions. The browser sends a Riot ID to the backend; Riot credentials and Supabase access remain server-side.

### Analysis flow

1. The frontend submits a Riot ID to `POST /api/analysis`.
2. The backend resolves the ID to a Riot account and PUUID, then requests up to 20 recent Ranked Solo/Duo match IDs. It fetches match details and filters out ineligible games.
3. Match data is reduced to per-game stats, including damage share, crowd control, vision, farming, team participation, wins, champions, and runes. These stats produce playstyle scores and tags, which are used to rank champion recommendations.
4. The backend saves the result and compact match stats in Supabase, then returns the analysis to the frontend.

The profile page retrieves saved analyses through `GET /api/analysis`, avoiding repeat Riot requests. A fresh analysis can be requested after the configured cooldown. The app does not create user accounts or save raw Riot match payloads.

### Data and services

- **Riot Games API** provides account, summoner, and match data for the LAN experience.
- **Data Dragon** provides champion, rune, item, and patch metadata. A build script generates JSON snapshots used by the app; this static data is separate from live player match data.
- **Supabase** stores saved analyses and compact match statistics.
- **Vercel** runs the serverless API; **Vite** builds the frontend.

For environment variables, local development, API routes, and checks, see [`spillthestats/BACKEND_README.md`](spillthestats/BACKEND_README.md).

Developed by **CocoaTeaDevs**: Julián Ramírez Díaz ([Jul1014](https://github.com/Jul1014)) and María Fernanda Cala ([mafecala](https://github.com/mafecala)).
