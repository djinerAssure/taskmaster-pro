# Taskmaster Pro

A REST API for task management built with **Node.js**, **Express 5**, **Prisma ORM**, and **SQLite**. It includes **Zod** request validation, global error handling, **OpenAPI / Swagger UI** documentation, and automated tests with **Jest** and **Supertest**.

> **Important — this project uses Cursor `.cursorrules`:**  
> At the **repository root** you will find **`.cursorrules`**, the file Cursor reads to steer the AI assistant (stack choices, Clean Architecture, Express/Prisma/security/testing expectations, documentation style, and how changes should be scoped). **Anyone editing this codebase in Cursor should treat `.cursorrules` as binding guidance for AI-assisted work** so generated patches stay consistent with the rest of the project.

---

## Project goal

Provide a clear, maintainable backend to manage tasks: create, list (with optional status filter), read, update, and delete tasks; persist data in SQLite; and expose documented HTTP contracts for clients and tools (Postman, code generators, etc.).

---

## Key features

- **Full CRUD** for tasks under the `/api/tasks` prefix.
- **Status filter** on list: `pending` or `completed` (via `status` query parameter).
- **Input validation** with Zod and consistent error responses.
- **Global error handling** (including known Prisma errors such as `P2025`).
- **Security-related headers** with Helmet, **CORS**, and bounded JSON parsing.
- **Interactive documentation** (Swagger UI) and **OpenAPI 3** JSON specification.
- **Sample data** via a Prisma seed script.
- **Tests**: endpoint integration, service unit tests, and middleware unit tests.
- **Cursor development:** project conventions for the AI assistant live in **`.cursorrules`** at the repository root (see the highlighted notice under the title).

---

## Prerequisites

| Requirement | Recommended version |
|-------------|---------------------|
| **Node.js** | **≥ 18.18** (LTS 20 or 22 recommended; matches `engines` in `package.json` and Prisma 6) |
| **npm** | Bundled with Node (or another compatible package manager) |

Optional: **Docker** if you later containerize the service (not included by default in this repository).

---

## Project structure

```text
taskmaster-pro/
├── .cursorrules               # Cursor: AI & project conventions (read this in Cursor)
├── prisma/
│   ├── schema.prisma          # Task model + TaskStatus enum (SQLite)
│   ├── migrations/            # Prisma migration history
│   └── seed.js                # Sample seed data
├── src/
│   ├── app.js                 # Express factory: middleware, routes, error handling
│   ├── server.js              # Entry point: loads .env and listens for HTTP
│   ├── controllers/
│   │   └── tasks.controller.js
│   ├── services/
│   │   └── tasks.service.js   # Business logic + Prisma access
│   ├── routes/
│   │   ├── tasks.routes.js
│   │   └── docs.routes.js     # Swagger UI + /openapi.json
│   ├── middleware/
│   │   ├── validateRequest.js
│   │   ├── errorHandler.js
│   │   └── notFoundHandler.js
│   ├── validators/
│   │   └── task.validator.js  # Zod schemas + API ↔ Prisma status mapping
│   ├── docs/
│   │   └── openapi.js         # OpenAPI 3 document (Swagger source)
│   └── lib/
│       └── prisma.js          # Prisma client singleton
├── tests/
│   ├── jest.env.js            # Test DATABASE_URL (isolated SQLite)
│   ├── jest.setup.js          # db push + disconnect
│   ├── integration/
│   │   └── endpoints.test.js
│   └── unit/
│       ├── tasks.service.test.js
│       ├── validateRequest.test.js
│       ├── errorHandler.test.js
│       └── notFoundHandler.test.js
├── jest.config.js
├── package.json
├── .env.example
└── README.md
```

The layout follows **layered separation** (routes → controllers → services → Prisma), aligned with **Clean Architecture** in the sense of keeping domain-oriented logic in services and HTTP transport in controllers/routes. Those principles are also captured for Cursor in **`.cursorrules`**.

---

## Dependencies

### Production (`dependencies`)

| Package | Purpose |
|---------|---------|
| `@prisma/client` | Generated ORM client from the Prisma schema |
| `cors` | CORS headers |
| `dotenv` | Load variables from `.env` |
| `express` | HTTP server and routing |
| `helmet` | Secure HTTP headers |
| `morgan` | HTTP request logging (disabled when `NODE_ENV=test`) |
| `swagger-ui-express` | Swagger UI from the OpenAPI document |
| `zod` | Runtime validation for bodies, query strings, and route params |

### Development (`devDependencies`)

| Package | Purpose |
|---------|---------|
| `prisma` | CLI: migrations, `db push`, `generate`, `db seed` |
| `jest` | Unit and integration test runner |
| `supertest` | HTTP assertions against the app in tests |

After `npm install`, the **`postinstall`** script runs **`prisma generate`**, which materializes the client under `node_modules` (avoids errors like *Cannot find module '.prisma/client/default'*).

---

## Environment variables

Copy the example file and adjust values:

```bash
cp .env.example .env
```

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | SQLite connection URL for Prisma | `file:./dev.db` |
| `PORT` | HTTP listen port | `3000` |

Do not commit **`.env`** (it is listed in `.gitignore`). Tests use their own database file `tests/test.db` via `tests/jest.env.js`.

---

## Running the application locally

**First-time setup (including seed), in order:**

```bash
npm install
cp .env.example .env
npx prisma migrate dev    # or: npm run db:push
npm run db:seed
npm start
```

### 1. Clone and install

```bash
cd taskmaster-pro
npm install
```

`npm install` runs the Prisma client generation step (`postinstall`).

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` if you need a different port or database file path. The seed script loads this file so **`DATABASE_URL` must be set before you run the seed** (see below).

### 3. Create or update the database

The database file and tables must exist **before** seeding. Apply the schema using either option:

**Option A — Migrations (recommended when migrations already exist in the repo):**

```bash
npx prisma migrate dev
```

**Option B — Push schema without relying on local migration history:**

```bash
npm run db:push
```

### 4. Load sample data (seed)

After `npm install`, the Prisma client is already generated (`postinstall`). To run the seed **correctly**, use this order every time you set up a fresh clone or a new database file:

1. **`npm install`** — installs dependencies and runs `prisma generate`.
2. **`.env` present** — copy from `.env.example` so `DATABASE_URL` points at your SQLite file (e.g. `file:./dev.db`).
3. **`npx prisma migrate dev`** *or* **`npm run db:push`** — creates/updates tables (`tasks`, etc.). Skipping this step causes seed to fail with errors such as *table does not exist*.
4. **`npm run db:seed`** — runs `prisma/seed.js` via the `prisma.seed` entry in `package.json` (equivalent to `npx prisma db seed`).

```bash
npm run db:seed
```

**Behavior:** the seed **removes all existing rows** in `tasks` and inserts a fixed set of sample tasks. Use it for local development only, not on production data you care about.

**Re-running:** you can run `npm run db:seed` again anytime after migrations/push; it will reset tasks to the same sample data.

### 6. Start the server

**Default mode:**

```bash
npm start
```

**Development mode** (restarts on file changes; Node with `--watch`):

```bash
npm run dev
```

By default the API is available at **`http://localhost:3000`** (or the `PORT` from `.env`).

### 7. Smoke check

```bash
curl -s http://localhost:3000/health
```

Expected response: `{"ok":true}`.

---

## npm scripts

| Script | Description |
|--------|-------------|
| `npm start` | Runs `src/server.js` |
| `npm run dev` | Server with `node --watch` |
| `npm test` | Jest: integration + unit tests (`--runInBand`) |
| `npm run db:generate` | `prisma generate` |
| `npm run db:migrate` | `prisma migrate dev` |
| `npm run db:push` | `prisma db push` |
| `npm run db:seed` | `prisma db seed` — runs `prisma/seed.js` (requires `.env` + schema applied via migrate or `db:push`) |

---

## HTTP API — Endpoint overview

Typical base URL: `http://localhost:3000`.

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Service health check |
| `GET` | `/openapi.json` | OpenAPI 3 specification (JSON) |
| `GET` | `/api-docs/` | **Swagger UI** (interactive docs) |
| `GET` | `/api/tasks` | List tasks; optional query `?status=pending` \| `completed` |
| `GET` | `/api/tasks/:id` | Task detail by integer `id` |
| `POST` | `/api/tasks` | Create task (`title` required; `description`, `status` optional) |
| `PATCH` | `/api/tasks/:id` | Partial update (at least one field) |
| `DELETE` | `/api/tasks/:id` | Delete task (**204** response with no body) |

Any undefined route returns **404** with `{ "error": "Route not found" }`.

Zod validation failures return **400** with `{ "error": "Validation failed", "details": { ... } }`.

---

## Swagger and OpenAPI

| Resource | Local URL (example) |
|----------|---------------------|
| **Swagger UI** | `http://localhost:3000/api-docs/` |
| **OpenAPI JSON** | `http://localhost:3000/openapi.json` |

The specification lives in **`src/docs/openapi.js`** and is served with `swagger-ui-express`. Use **Try it out** in Swagger to call the API (same origin as the server).

---

## Data model (Prisma + SQLite)

- **Table** `tasks` (mapped from the `Task` model).
- **Fields:** `id` (auto-increment), `title`, `description` (optional), `status` (`PENDING` \| `COMPLETED` in the database; exposed as `pending` \| `completed` in the API), `createdAt` (ISO string in JSON).

Schema file: `prisma/schema.prisma`.

---

## Automated tests

```bash
npm test
```

- **Integration** (`tests/integration/endpoints.test.js`): health, OpenAPI, Swagger, global 404, and full `/api/tasks` flow with Supertest and the test SQLite database.
- **Unit — service** (`tests/unit/tasks.service.test.js`): `tasks.service` operations against the same test database.
- **Unit — middlewares**: `validateRequest`, `errorHandler`, `notFoundHandler`.

Configuration: `jest.config.js`, test env in `tests/jest.env.js`, database preparation in `tests/jest.setup.js`. The **`tests/test.db`** file is created/updated with `prisma db push` at the start of the suite.

---

## Security and practices (summary)

- **Helmet** with a CSP tuned to allow Swagger UI assets.
- **CORS** enabled (tighten allowed origins in real deployments).
- **JSON body size limit** (`1mb` in `app.js`).
- Input validation to reject invalid payloads and reduce error surface.

For production: terminate TLS in front of Node, add rate limiting, authentication/authorization, and review CORS for your environment.

---

## Troubleshooting

| Symptom | What to do |
|---------|------------|
| `Cannot find module '.prisma/client/default'` | Run `npx prisma generate` (or reinstall with `npm install` to trigger `postinstall`). |
| Prisma error: table does not exist | Run `npx prisma migrate dev` or `npm run db:push`. |
| Prisma requires a newer Node | Upgrade Node to **≥ 18.18** (LTS 20/22 recommended). |
| Seed fails (`table does not exist`, etc.) | Run **`npx prisma migrate dev`** or **`npm run db:push`** after `npm install`, then **`npm run db:seed`**. Confirm `.env` exists and `DATABASE_URL` matches the SQLite file you migrated. |

---

## License and contributions

This repository is a sample / template project. Add the license and contribution guidelines that fit your organization.

Common extensions: list pagination, JWT authentication, rate limiting, Docker Compose (app + SQLite volume), and CI running `npm test` plus `prisma migrate deploy`.
