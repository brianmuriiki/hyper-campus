# HYPER-CAMPUS web client

React/Vite client for the independent Hyper Campus API. It no longer connects directly to a database or managed backend service.

## Local development

1. Start PostgreSQL with pgvector. Uploaded documents, chat attachments, and profile pictures are stored in PostgreSQL.
2. Configure and start the API using [`../hyper-campus-api/README.md`](../hyper-campus-api/README.md).
3. Copy `.env.example` to `.env` and set `VITE_API_URL` to the API's `/api/v1` URL.
4. Install dependencies with `npm install`, then run `npm run dev`.

The API owns authentication, authorization, PostgreSQL access, file storage, AI requests, and LiveKit token creation. The browser keeps short-lived access and refresh tokens in local storage and sends them to the API.

## Production deployment

The `Frontend CI` workflow lints and builds pull requests and pushes to `main`. A successful push to `main` then deploys the prebuilt app to Vercel. `vercel.json` disables Vercel's separate Git-triggered deployments so each production change waits for CI.

Add these Actions secrets to the `hyper-campus` GitHub repository under **Settings → Secrets and variables → Actions**:

- `VERCEL_TOKEN`: a Vercel access token.
- `VERCEL_ORG_ID`: the Vercel team/account ID that owns the project.
- `VERCEL_PROJECT_ID`: the Vercel project ID.

Find the IDs in the Vercel project settings or in `.vercel/project.json` after linking this directory with `vercel link`. Keep the existing Vercel production environment variable `VITE_API_URL` set to the Render API's `/api/v1` URL. Pull requests continue to run CI but do not deploy.
