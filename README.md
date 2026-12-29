# TamilGuard AI

**Tamil and Tanglish content review with AI suggestions and human decisions.** Paste a message, request an analysis, inspect its explanation, and approve or reject the content. This repository is a local review workspace, not an automated moderation service or a measured hate speech classifier.

## Quick start

Requirements: Node.js 22.9+ and an [OpenRouter](https://openrouter.ai/) API key with access to the configured model.

```bash
git clone https://github.com/itzdineshx/Tamil_Guard_ai.git
cd Tamil_Guard_ai
npm ci
cp .env.example .env
```

Set `OPENROUTER_API_KEY` in `.env`. On Windows PowerShell, use `Copy-Item .env.example .env` in place of `cp`. Then:

```bash
npm run dev
```

Open **http://localhost:3000**. The app opens directly to the review workspace; no account or password is required. Without a key, the interface still loads, but analysis returns a clear configuration error and does not save a verdict.

For a local production build:

```bash
npm run build
npm start
```

`npm start` serves `dist/` and the API on port 3000, or `PORT` when set. Run `npm test` for the server validation tests.

## Workflow

```mermaid
flowchart TD
    A["Paste Tamil or Tanglish text"] --> B["POST /api/analyze"]
    B --> C["Validate input on server"]
    C --> D["OpenRouter model"]
    D --> E["Validate JSON result"]
    E --> F["Show score, severity, emotion, explanation"]
    F --> G["Save pending item in browser"]
    G --> H{"Human reviewer"}
    H --> I["Approve content"]
    H --> J["Reject content"]
    G --> K["Dashboard and local analytics"]
    K --> L["Export CSV"]
    C --> M["Error shown; no verdict saved"]
    D --> M
    E --> M
```

The model output is an **estimate**. A high score is not a factual determination. Human review is especially important for quotations, sarcasm, dialect variation, political speech, and ambiguous context.

## Architecture

```mermaid
flowchart LR
    Browser["React + TypeScript UI"] --> API["Node API route"]
    API --> Provider["OpenRouter chat completion"]
    Browser --> Storage["Browser localStorage"]
    Storage --> Dashboard["Review queue, charts, CSV"]
```

| Layer | Code | Responsibility |
| --- | --- | --- |
| UI | `App.tsx`, `pages/`, `components/` | Navigation, input, review actions, counts and charts |
| Browser API client | `services/moderationService.ts` | Same-origin request and visible API errors |
| Development API | `vite.config.ts` | Mounts the Node handler during `npm run dev` |
| Production API and static files | `server/start.mjs` | Serves `dist/` and `/api/analyze` |
| Hosted API | `api/analyze.mjs`, `netlify/functions/analyze.mjs` | Serverless adapters for Vercel and Netlify |
| Analysis and validation | `server/moderate.mjs` | Keeps the key server-side, constrains input, times out requests, validates model JSON |
| Persistence | `localStorage` | Saves analyses and reviewer decisions on the current browser |

The API key is read by the server from `OPENROUTER_API_KEY`; it is never compiled into browser JavaScript. `OPENROUTER_MODEL` defaults to `google/gemini-2.0-flash-001` and can be changed in `.env`. Provider access, prices, and model availability depend on your OpenRouter account. The submitted text leaves your machine when you analyze it.

### Vercel and Netlify deployments

Both hosting adapters expose the same `/api/analyze` path used locally. Vercel uses `api/analyze.mjs`; Netlify uses `netlify/functions/analyze.mjs` with the `public/_redirects` rule and `netlify.toml`. Add `OPENROUTER_API_KEY` to the host's **server environment variables** (and optionally `OPENROUTER_MODEL`), then redeploy. Do not configure it with a `VITE_` prefix or place it in client code. A static-only host without a server function cannot perform analysis.

### API

`POST /api/analyze` accepts JSON `{"text":"..."}` (1–5000 characters). A successful response contains `hateScore` (0–100), `emotion`, `severity` (`LOW`, `MEDIUM`, `HIGH`), `confidence` (0–1), `explanation`, and `isFlagged`. Invalid input returns 400; missing server configuration returns 503; provider failures return 502; timeouts return 504. Failures never produce a fabricated safe result.

## What is and is not stored

The review queue and CSV export come from this browser's local storage. Clearing site data removes them; there is no database, shared queue, synchronization, login, or role based access. The dashboard counts describe this local activity only. They do not claim model accuracy, request volume, live traffic, or uptime.

Do not expose this server directly to the public internet without adding authentication, rate limits, abuse controls, and durable storage. In particular, an unauthenticated public API would let others spend your OpenRouter quota. Avoid entering sensitive personal data unless sending it to the configured provider is acceptable.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| “Set OPENROUTER_API_KEY...” | Copy `.env.example` to `.env`, set the key, restart the server |
| Provider error | Check key, model access, quota, network, and provider status |
| Invalid JSON response | The selected model did not return the expected schema; retry or change `OPENROUTER_MODEL` |
| Empty charts | Analyze a message successfully first; data is per browser |
| Different results in another browser | Data is stored locally, not on a server |

## Development

```bash
npm test
npm run build
```

The UI uses React, TypeScript, Vite, Recharts and locally compiled Tailwind CSS. The API uses Node's HTTP primitives. Contributions should keep provider secrets on the server and represent provider errors as errors rather than low risk moderation verdicts.

Licensed under the terms in [LICENSE](LICENSE).
