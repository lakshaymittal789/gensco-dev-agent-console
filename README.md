# Gensco Dev Agent Console

Single page Vite, React, and TypeScript demo that preserves the original console design and interactions. All content is sample data; the agent never merges and every pull request requires human review.

## Run locally

```sh
npm install
npm run dev
```

Vite prints the local URL after the development server starts.

## API contract

Set `VITE_API_BASE_URL` in a `.env` file to enable the backend. Leave it empty (or unset) to use the built-in mock data and timed run simulation.

- `GET /stories` returns an array of stories.
- `POST /runs` accepts `{ "storyId": "AB#2417" }` and returns `{ "id": "run-id" }`.
- `GET /runs/:runId/events` streams Server-Sent Events. Each event's JSON data is a `RunEvent` with `type` (`stage-start`, `stage-log`, `stage-done`, or `complete`), `stage`, and the optional `agent`, `message`, and `tokens` fields.
- `GET /runs/:runId/pull-request` returns `{ "id": "pr-id", "title": "..." }`.
- `POST /pull-requests/:prId/reviews` accepts `{ "decision": "approve" | "changes" }` and returns `{ "message": "..." }`.

The API functions in `src/api/client.ts` use these endpoints when `VITE_API_BASE_URL` is configured. Without it, they return `src/data/mock.ts` data and simulate the stage events in the browser.
