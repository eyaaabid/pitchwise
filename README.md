# Pitchwise

Pitchwise is a practice workspace for technical interviews. It includes a
dashboard, live practice room, session replay, progress tracking, and a peer
practice preview.

## Getting started

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Run the production checks with:

```bash
npm run lint
npm run build
```

## Project structure

- `src/app/` contains the Next.js app entry point, shared layout, and styles.
- `src/components/` contains the workspace shell and focused UI for each screen.
- `src/lib/supabase/` contains browser and server Supabase clients.
- `src/features/workspace/` contains workspace types and sample practice data.
- `supabase/migrations/` contains database migrations for the backend.

The current workspace is an interactive local preview. Session metrics and
interview transcripts are sample data; completed practice status and peer-room
rubric ratings are stored in the browser. The authenticated `GET` and `POST`
`/api/sessions` endpoints use Supabase for session records. Apply the Supabase
migration before using them. Supabase clients read `NEXT_PUBLIC_SUPABASE_URL`
and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from `.env.local`. Email/password
authentication uses Supabase Auth; set the development site URL to
`http://localhost:3000` and allow `http://localhost:3000/auth/callback` in
Supabase's Auth URL configuration.
