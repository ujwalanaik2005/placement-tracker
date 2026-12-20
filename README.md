# Placement Tracker

A React and Express application for organizing job and internship applications.
The dashboard uses MongoDB through the backend API. Existing Phase 2 browser
data can be imported with explicit confirmation.

## Project structure

```text
client/   React, Vite, and TypeScript frontend
server/   Express, Mongoose, and TypeScript API
```

## Prerequisites

- Node.js 20 or newer
- npm (included with Node.js)
- MongoDB Community Server running locally, or a MongoDB connection URI

## Install dependencies

Run these commands from the project root:

```bash
npm install --prefix client
npm install --prefix server
```

## Configure MongoDB and the API

Copy `server/.env.example` to `server/.env`, then set `MONGODB_URI` to your
MongoDB connection string. The example uses a local database at
`mongodb://127.0.0.1:27017/placement-tracker`. `PORT` defaults to `5000`,
`CLIENT_ORIGIN` defaults to `http://localhost:5173`, and `NODE_ENV` defaults
to `development`. The local `.env` file is ignored by Git; do not commit
database credentials.

Start the backend from the project root:

```bash
npm run dev --prefix server
```

## Start the frontend

In another terminal, run:

```bash
npm run dev --prefix client
```

Open the frontend URL printed by Vite (normally `http://localhost:5173`). Vite
proxies `/api` requests to the local backend on port `5000`.

## REST API

All application endpoints use JSON. Successful responses wrap their result in
`{ "data": ... }`; errors use `{ "error": { "code": "...", "message": "..." } }`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/applications` | List applications |
| `GET` | `/api/applications/:id` | Read one application |
| `POST` | `/api/applications` | Create an application; an optional `legacyId` makes local imports retry-safe |
| `PUT` | `/api/applications/:id` | Update an application |
| `DELETE` | `/api/applications/:id` | Delete an application |

Request fields are validated by the API, including status/type values, field
lengths, dates, and HTTP(S) job URLs.

## Import existing browser data

When valid Phase 2 records are found in this browser, the dashboard displays
their count and asks before importing. Canceling leaves the data unchanged.
Import retries use each original local ID to avoid duplicate imports after a
partial failure. The original localStorage key is kept until the server
confirms every imported record and a verified local backup is written; only
then is the active key removed. If import or backup fails, the original data
remains available to retry or export. The backup remains in this browser's
localStorage under `placement-tracker:applications:v1:backup`.

## Tests and builds

Run backend and frontend tests and builds from the project root:

```bash
npm run test --prefix server
npm run test --prefix client
npm run build --prefix server
npm run build --prefix client
```

The backend tests use `mongodb-memory-server` and need no external database or
credentials. Dependency audits:

```bash
npm audit --prefix server
npm audit --prefix client
```

## Security and deployment

This phase does **not** implement authentication, authorization, or per-user
data ownership. Every caller that can reach the API shares access to the same
application records. Keep it on a trusted local/private network; do not expose
it to the public internet or deploy it for multiple users. A public deployment
requires authentication and ownership isolation. Configure `CLIENT_ORIGIN` to
the exact trusted frontend origin; never put MongoDB credentials in frontend
environment variables or browser bundles.
