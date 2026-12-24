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
- `src/features/workspace/` contains workspace types and sample practice data.

The workspace is an interactive local preview. Session metrics and interview
transcripts are sample data; completed practice status and peer-room rubric
ratings are stored in the browser.
