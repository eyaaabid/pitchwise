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

The workspace is an interactive preview: authenticated practice-session
records and candidate responses are stored in Supabase, while session metrics,
interviewer prompts, and peer-room rubric ratings remain sample or
browser-local data. The
authenticated `GET` and `POST` `/api/sessions` endpoints list and create
sessions; `PATCH /api/sessions/[id]` completes an in-progress session.
`GET` and `POST` `/api/sessions/[id]/messages` list and save candidate
responses.
Apply the Supabase migration before using these endpoints. Supabase clients
read `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from
`.env.local`. Email/password authentication uses Supabase Auth; set the
development site URL to `http://localhost:3000` and allow
`http://localhost:3000/auth/callback` in Supabase's Auth URL configuration.
