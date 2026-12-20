# Placement Tracker

A beginner-friendly MERN application for organizing job and internship
applications. The project is split into a React frontend and an Express API.
MongoDB and authentication will be added in a later phase.

The current application dashboard stores its data temporarily in your
browser's localStorage. Data is limited to this browser profile and is not
synced or backed up.

## Project structure

```text
client/   React, Vite, and TypeScript frontend
server/   Express and TypeScript backend
```

## Prerequisites

- Node.js 20 or newer
- npm (included with Node.js)

## Install dependencies

Run these commands from the project root:

```bash
npm install --prefix client
npm install --prefix server
```

## Start the development servers

Open two terminals at the project root. In the first terminal, start the
frontend:

```bash
npm run dev --prefix client
```

In the second terminal, start the backend:

```bash
npm run dev --prefix server
```

Vite prints the local frontend URL in its terminal. The API listens on port
`5000` by default; set the `PORT` environment variable to use another port.

## Build

```bash
npm run build --prefix client
npm run build --prefix server
```