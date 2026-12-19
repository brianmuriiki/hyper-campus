# HYPER-CAMPUS web client

React/Vite client for the independent Hyper Campus API. It no longer connects directly to a database or managed backend service.

## Local development

1. Start PostgreSQL with pgvector. Uploaded documents, chat attachments, and profile pictures are stored in PostgreSQL.
2. Configure and start the API using [`../hyper-campus-api/README.md`](../hyper-campus-api/README.md).
3. Copy `.env.example` to `.env` and set `VITE_API_URL` to the API's `/api/v1` URL.
4. Install dependencies with `npm install`, then run `npm run dev`.

The API owns authentication, authorization, PostgreSQL access, file storage, AI requests, and LiveKit token creation. The browser keeps short-lived access and refresh tokens in local storage and sends them to the API.
