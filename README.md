![Formula 1® Companion Cover Image](assets/repo-cover.png)

# F1® Companion Backend API

[![pipeline status](https://gitlab.com/AhmadZaweet/f1-companion-backend/badges/main/pipeline.svg)](https://gitlab.com/AhmadZaweet/f1-companion-backend/-/commits/main)
[![coverage report](https://gitlab.com/AhmadZaweet/f1-companion-backend/badges/main/coverage.svg)](https://gitlab.com/AhmadZaweet/f1-companion-backend/-/commits/main)

![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)
![Swagger](https://img.shields.io/badge/-Swagger-%23Clojure?style=for-the-badge&logo=swagger&logoColor=white)
![MariaDB](https://img.shields.io/badge/MariaDB-003545?style=for-the-badge&logo=mariadb&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![Jest](https://img.shields.io/badge/-jest-%23C21325?style=for-the-badge&logo=jest&logoColor=white)

## Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
  - [Request Lifecycle](#request-lifecycle)
  - [Authentication & Authorization](#authentication--authorization)
  - [Error Translation](#error-translation)
  - [Caching](#caching)
  - [Rate Limiting Tiers](#rate-limiting-tiers)
  - [Observability](#observability)
  - [Health Checks](#health-checks)
- [Data Model](#-data-model)
- [API Surface](#-api-surface)
  - [Analytics Engine](#analytics-engine)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#-prerequisites)
  - [Local Development Setup](#-local-development-setup)
  - [Running with Docker](#-running-with-docker)
- [Environment Variables](#-environment-variables)
- [Available Scripts](#-available-scripts)
- [Testing](#-testing)
- [CI/CD Pipeline](#-cicd-pipeline)
- [API Documentation](#-api-documentation)
- [Contributing](#-contributing)
- [License](#-license)
- [Acknowledgments](#-acknowledgments)

---

## 📖 Overview

The **F1® Companion Backend API** is a versioned, production-shaped REST API
serving Formula 1® data — races, drivers, teams, circuits, competitions,
standings, lineups, and derived analytics.

It is built on NestJS with Prisma (the new `prisma-client` generator plus the
MariaDB driver adapter) over MariaDB, and the engineering focus is less on
CRUD than on the layers around it: role-based authorization enforced at the
route level, centralised exception translation so database errors never leak
as raw 500s, tiered rate limiting, response caching, correlation-ID request
tracing, structured Winston logging, multi-signal health probes, and a CI
pipeline that lints, tests, gates on coverage, builds a hardened container,
and scans it for vulnerabilities before it ever reaches `main`.

Every resource module follows the same controller → service → Prisma shape,
so adding a resource is mechanical rather than architectural — the
interesting engineering lives in `common/`, `auth/`, and `analytics/`.

## ✨ Key Features

- **Role-Based Access Control** — a custom `@Roles()` decorator paired with a `RolesGuard` resolves required roles via NestJS's `Reflector.getAllAndOverride` (handler metadata wins, falls back to controller metadata). Routes without the decorator are unrestricted by design — authorization is opt-in and explicit, never implied.
- **Session-Based Authentication** — Passport local strategy + `express-session`, with sessions persisted in the same MariaDB database via `@quixo3/prisma-session-store` (no Redis dependency for session state) and a `PassportSerializer` that keeps the full user object (minus password) on the session.
- **Password Hashing with Argon2** — `argon2.verify`/`argon2.hash` rather than bcrypt, applied both at login (`AuthService.validateUser`) and at admin-seed time.
- **Defensive Request Validation** — a global `ValidationPipe` with `forbidUnknownValues: true` and `forbidNonWhitelisted: true`, rejecting payloads carrying unexpected fields rather than silently dropping them, plus implicit type conversion for query/param coercion (`?skip=5` arrives as a `number`, not a `string`).
- **Layered Error Translation** — two exception filters running as a stack: a global `HttpExceptionFilter` (`@Catch()`) that shapes every error into a consistent `{ statusCode, error, message, timestamp, path, correlationId }` envelope and logs it, and an app-level `PrismaExceptionFilter` (`@Catch(Prisma.PrismaClientKnownRequestError)`) that maps ORM error codes (`P2002` unique violation → 409, `P2025` missing record → 404, `P2000`/`P2014` → 400/409) onto correct HTTP semantics instead of a generic 500.
- **Correlation-ID Tracing** — every request (except `/health`) gets an `X-Correlation-Id`, either propagated from the incoming header or generated with `crypto.randomUUID()`, echoed back on the response and threaded through both the logging interceptor and the error filter so a single ID ties a client-visible error to its server-side log line.
- **Structured Request Logging** — a global `LoggingInterceptor` logs `<-- METHOD url` on entry and `--> METHOD url STATUS — Nms` on completion, tagged with the correlation ID, on top of a Winston logger configured with `nest-winston`'s pretty, colorized, timestamped console format.
- **Response Caching** — `CacheModule` registered globally with a configurable TTL/max (`CACHE_TTL`, `CACHE_MAX`), backed by a global `CacheInterceptor` (`APP_INTERCEPTOR`) so GET endpoints are memoized automatically; the health endpoint explicitly opts out with `@CacheTTL(0)` so it never serves a stale status.
- **Tiered Rate Limiting** — three independent `ThrottlerModule` windows (burst, sustained, long-window) enforced globally via `APP_GUARD`, rather than one blanket limit.
- **Security Headers & Transport Hardening** — Helmet with an explicit CSP (`default-src 'self'`, no inline scripts) and a 1-year HSTS policy with `preload`, plus Brotli-quality-tuned response `compression` and CORS locked to an `ALLOWED_ORIGINS` allowlist with credentials enabled.
- **Multi-Signal Health Probes** — a Terminus-backed `/health` endpoint that checks five independent signals in parallel: live DB connectivity (`PrismaHealthIndicator.pingCheck`), heap usage, RSS usage, disk usage (via `df` shelled out and cross-checked against Terminus's own disk indicator), and a self-ping to the running Swagger endpoint — built for container orchestrators, not just a static "ok".
- **Analytics Engine** — a dedicated module computing derived, non-trivial statistics (career summaries, win/podium rates, season champions, head-to-head driver comparisons across shared seasons) directly from relational data, rather than exposing raw tables.
- **URI Versioning** — all routes namespaced under a global `api` prefix with explicit URI-based versioning (`/api/v1/...`), so breaking changes ship as a new version rather than a silent mutation.
- **Interactive Documentation** — Swagger/OpenAPI generated entirely from decorators (every endpoint documents its 400/403/404/500 shapes), served with a themed (Dracula) UI and cookie-auth wired in for testing authenticated routes directly from the browser.
- **Coverage-Gated CI** — the pipeline enforces a minimum coverage threshold across statements, branches, functions, and lines; merge requests that regress below it fail the pipeline.
- **Hardened, Multi-Stage Container** — a two-stage Alpine Docker build that installs with `--ignore-scripts`, runs as a non-root `nestjs` user via `su-exec`, and uses `dumb-init` for correct signal handling/zombie reaping in production.

## 🏗 Architecture

### Request Lifecycle

```mermaid
flowchart LR
    REQ([Request]) --> CID[Correlation ID<br/>middleware]
    CID --> H[Helmet + CORS +<br/>Compression]
    H --> T[ThrottlerGuard<br/>tiered rate limits]
    T --> A[AuthenticatedGuard /<br/>RolesGuard<br/>authn + authz]
    A --> V[ValidationPipe<br/>validate + transform,<br/>reject unknown fields]
    V --> L[LoggingInterceptor<br/>structured request logging]
    L --> CA[CacheInterceptor<br/>response memoization]
    CA --> C[Controller]
    C --> S[Service]
    S --> P[PrismaService]
    P --> CS[ClassSerializerInterceptor<br/>response shaping]
    CS --> RES([Response])

    T -.throws.-> EF
    A -.throws.-> EF
    V -.throws.-> EF
    C -.throws.-> EF
    S -.throws.-> EF
    P -.throws.-> EF
    EF[HttpExceptionFilter /<br/>PrismaExceptionFilter<br/>error translation] -.-> RES

    style EF fill:#4a1a1a,stroke:#c0392b,color:#fff
    style RES fill:#1a3a1a,stroke:#27ae60,color:#fff
    style REQ fill:#1a2a3a,stroke:#2980b9,color:#fff
```

Solid arrows are the happy path. Dashed arrows show that any stage — a guard
rejecting a request, a pipe failing validation, or the controller/service/Prisma
layer throwing — is caught by the exception filters and translated into a
consistent JSON error envelope, rather than surfacing as an unhandled error.

### Authentication & Authorization

Login is session-based, not JWT: `POST /auth/login` runs Passport's local
strategy, which calls `AuthService.validateUser` to look up the user and
verify their password with `argon2.verify`. On success, `SessionSerializer`
stores the user (password stripped) on the session, and
`@quixo3/prisma-session-store` persists that session server-side in the same
MariaDB database — so sessions survive a restart without needing Redis.

Every protected route is guarded twice:

```ts
@Roles(Role.ADMIN)
@UseGuards(AuthenticatedGuard, RolesGuard)
@Post()
create(@Body() dto: CreateTeamDto) { ... }
```

`AuthenticatedGuard` checks `request.isAuthenticated()` (did Passport
deserialize a valid session?). `RolesGuard` then reads the metadata set by
`@Roles()` via `Reflector.getAllAndOverride` — handler-level metadata takes
precedence over controller-level — and checks it against the authenticated
user's `role` enum (`ADMIN` / `USER`). Routes without `@Roles()` are
unrestricted by design: authorization is opt-in and explicit.

### Error Translation

Two filters run in a deliberate order. `PrismaExceptionFilter` is registered
as an app-level `APP_FILTER` and only catches
`Prisma.PrismaClientKnownRequestError`, mapping known Prisma error codes to
HTTP status:

| Prisma Code | Meaning                 | HTTP Status |
| ----------- | ----------------------- | ----------- |
| `P2000`     | Value too long for type | 400         |
| `P2002`     | Unique constraint fails | 409         |
| `P2014`     | Relation violation      | 409         |
| `P2025`     | Record not found        | 404         |

`HttpExceptionFilter` is registered globally via `useGlobalFilters` and
catches everything else (`@Catch()`), including all `HttpException`
subclasses. It normalizes the response into:

```json
{
  "statusCode": 404,
  "error": "Not Found",
  "message": "No driver found with ID 999.",
  "timestamp": "2026-08-02T12:00:00.000Z",
  "path": "/api/v1/drivers/999",
  "correlationId": "b3f1c2a0-..."
}
```

and logs the same correlation ID server-side, so a client-reported error can
be grep'd straight out of the logs.

### Caching

`CacheModule.registerAsync` is registered globally in `AppModule` with a
configurable TTL and max entry count (`CACHE_TTL`, `CACHE_MAX`, defaulting to
300s / 100 entries), backed by a global `CacheInterceptor` provided via
`APP_INTERCEPTOR`. GET responses are memoized automatically per-route without
per-controller opt-in. The health endpoint is the deliberate exception — it's
decorated with `@CacheTTL(0)` so uptime checks always hit live data.

### Rate Limiting Tiers

| Tier     | Window | Limit        | Purpose           |
| -------- | ------ | ------------ | ----------------- |
| `short`  | 2s     | 3 requests   | Burst suppression |
| `medium` | 10s    | 20 requests  | Sustained abuse   |
| `long`   | 60s    | 100 requests | Overall quota     |

All three windows are enforced simultaneously by a single global
`ThrottlerGuard`; a request only needs to violate one tier to be rejected.

### Observability

A `correlationIdMiddleware` runs before everything else (skipping `/health`
to keep probes noise-free), attaching an `X-Correlation-Id` to
`req.correlationId` — reused from the incoming header if the caller supplied
one, otherwise generated fresh with `crypto.randomUUID()`. It's echoed back
on the response header, logged on both the way in and the way out by
`LoggingInterceptor`, and included in every error envelope, so a single ID
threads a request across client, server logs, and error response.

Logging itself runs through `nest-winston`, replacing Nest's default logger
with a Winston console transport formatted for readability (timestamps,
colors, `nestLike` formatting) rather than raw JSON — tuned for local/dev
readability while remaining structured enough to parse in aggregation.

### Health Checks

`GET /health` runs five checks in parallel via Terminus's `HealthCheckService`:

| Check         | What it verifies                                                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `database`    | Live Prisma ping against MariaDB, with response time                                                                                      |
| `memory_heap` | Node heap usage against a 300MB threshold                                                                                                 |
| `memory_rss`  | Process RSS against a 300MB threshold                                                                                                     |
| `disk_health` | Root filesystem usage — Terminus's own indicator, cross-checked by shelling out to `df -B1 /` for a human-readable breakdown              |
| `http`        | Self-ping against the app's own `/docs` endpoint, proving the HTTP stack itself is serving requests, not just that the process is alive   |

This is built to answer "is this instance actually healthy" for an
orchestrator, not just "is the process running."

## 🗄 Data Model

Prisma schema is split one-model-per-file under `prisma/schema/`, generated
with the new `prisma-client` generator (not the legacy `prisma-client-js`)
into `src/generated/prisma/`, and connected through `@prisma/adapter-mariadb`
rather than the default binary engine.

```mermaid
erDiagram
    Competition ||--o| Circuit : hosts
    Competition ||--o{ Race : has
    Circuit ||--o{ Race : "held at"
    Race ||--o| RaceFastestLap : records
    Driver ||--o{ RaceFastestLap : sets
    Driver }o--|| Nationality : has
    Driver }o--|| Country : "born in"
    Driver ||--o{ DriverStandings : accumulates
    Driver ||--o{ TeamDriversLineup : drives_for
    Team ||--o{ DriverStandings : fields
    Team ||--o{ TeamDriversLineup : fields
    Team ||--o{ TeamStandings : accumulates
    User ||--o{ Session : authenticates
```

Notable modeling decisions:

- **Composite primary keys everywhere a fact is inherently per-season** — `DriverStandings` keys on `(driverID, season)`, `TeamStandings` on `(teamID, season)`, `TeamDriversLineup` on `(driverID, teamID, season)`, `RaceFastestLap` on `(raceID, driverID)` — so "insert the same season twice" is a database-level constraint violation, not an application-level check.
- **Unsigned, right-sized integer types throughout** (`@db.UnsignedInt`, `@db.UnsignedSmallInt`, `@db.UnsignedTinyInt`) rather than defaulting every numeric column to a signed 32-bit int.
- **`Decimal` for anything that's actually money/points** (`career_points`, `points`, `race_distance`, circuit `length`) instead of `Float`, avoiding floating-point drift on championship point totals.
- **Sessions live in the same relational schema** (`users_sessions` table) as the domain data — one datastore for both, no separate Redis/Mongo session store to operate.
- **`Json` columns for irregular, non-queried shapes** — `highest_race_finish`, `highest_grid_position`, `lap_record`, and per-session `laps` on `Race`, where forcing a rigid relational shape wouldn't pay for itself.

## 🔌 API Surface

| Resource             | Path                     |
| --------------------- | ------------------------ |
| Authentication       | `/auth`                  |
| Users                | `/users`                 |
| Teams                | `/teams`                 |
| Drivers              | `/drivers`               |
| Circuits             | `/circuits`              |
| Races                | `/races`                 |
| Competitions         | `/competitions`          |
| Driver Standings     | `/drivers-standings`     |
| Team Standings       | `/teams-standings`       |
| Team–Driver Lineups  | `/teams-drivers-lineups` |
| Analytics            | `/analytics`             |
| Health               | `/health`                |

All resources sit behind the global `api` prefix with URI versioning
(`/api/v1/...`). List endpoints share a common `BaseGetEntitiesDto` (`skip`,
`take`, `sortOrder`) and a `paginate()` helper that runs the `findMany`/`count`
Prisma queries concurrently and returns a uniform
`{ data, total, skip, take }` envelope via `PaginatedResponseDto`.

### Analytics Engine

`/analytics` is the module where the API stops being CRUD and starts doing
real computation over the relational data, entirely on the server so the
frontend never has to reassemble it client-side:

| Endpoint                                            | Computes                                                                                                                                                                                       |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /analytics/drivers/:driverID/career-summary`   | Win rate, podium rate, average points per season, best/worst championship season, career fastest-lap count — derived from every `DriverStandings` row for that driver                        |
| `GET /analytics/seasons/:season/summary`            | Drivers' champion, constructors' champion, most-wins driver, and the points gap between 1st and 2nd — resolved with parallel Prisma queries, not sequential round-trips                       |
| `GET /analytics/compare/drivers?driverA=&driverB=`  | Full head-to-head: career totals for both drivers, a per-category advantage breakdown (wins, podiums, points, titles, fastest laps, head-to-head season wins), and a season-by-season comparison restricted to seasons both drivers actually competed in |

The head-to-head comparison in particular does real set-intersection work —
it computes the shared-season set between two drivers' standings, pulls each
driver's team for those specific seasons from `TeamDriversLineup`, and
resolves a per-season "winner" by championship position — all behind a single
authenticated GET request.

## 📂 Project Structure

```text
f1-companion-backend/
├── data/
│   └── seed-data/            # JSON fixtures for database seeding
├── prisma/
│   ├── schema/               # Schema split one model per file
│   ├── migrations/           # Migration history
│   └── seed.ts               # Seeding script (fixtures + faker users + admin)
├── config/
│   └── swagger.config.ts     # Swagger tag/description registration
├── src/
│   ├── main.ts               # Bootstrap: pipes, filters, interceptors, helmet, session, swagger
│   ├── app.module.ts         # Root module: throttler, cache, global providers
│   ├── auth/                 # Strategies, guards, roles decorator, session serializer
│   ├── common/
│   │   ├── filters/           # HTTP exception filter
│   │   ├── interceptors/      # Logging interceptor
│   │   ├── middleware/        # Correlation-ID middleware
│   │   ├── decorators/        # Paginated Swagger response decorator
│   │   ├── dto/                # PaginatedResponseDto
│   │   ├── utils/              # paginate() helper
│   │   ├── prisma.service.ts  # Prisma client lifecycle (MariaDB adapter)
│   │   └── prisma-exception.filter.ts
│   ├── health/                # Terminus health checks (DB, memory, disk, HTTP)
│   ├── analytics/             # Career summaries, season summaries, head-to-head
│   ├── base-dto/               # Shared pagination DTO primitives
│   ├── circuits/ drivers/ races/ teams/ competitions/
│   ├── drivers-standings/ teams-standings/ teams-drivers-lineups/
│   ├── users/
│   ├── generated/prisma/     # Generated Prisma client (prisma-client generator)
│   ├── test-utils/           # Shared test helpers (Prisma mock factory, fixtures)
│   └── __mocks__/             # Module mocks (uuid)
├── test/
│   └── app.e2e-spec.ts       # End-to-end suite
├── .gitlab/ci/               # Pipeline job definitions (test, lint, docker build, scan)
├── .husky/                   # Pre-commit hooks
├── biome.json                # Lint + format configuration
├── docker-compose.yml
└── Dockerfile                 # Multi-stage, non-root, dumb-init hardened build
```

## 🚀 Getting Started

### 📦 Prerequisites

| Tool      | Purpose                     | Recommended  |
| --------- | --------------------------- | ------------ |
| `Node.js` | Runtime                     | `20.x` (LTS) |
| `npm`     | Package manager             | `10.x`+      |
| `git`     | Version control             | latest       |
| `Docker`  | Containerisation (optional) | latest       |
| `MariaDB` | Database (local dev)        | `lts`+       |

### 🖥️ Local Development Setup

```bash
git clone https://github.com/ahmad-zaweet/f1-companion-backend.git
cd f1-companion-backend
npm install
cp .env.local.example .env       # then fill in values
npx prisma migrate dev
npm run prisma:seed
npm run start:dev
```

The API will be available at `http://localhost:3000`.

### 🐳 Running with Docker

```bash
cp .env.local.example .env.local
# Point DATABASE_HOST/USER/PASSWORD/NAME at the compose service (db:3306)

./run-with-docker-compose.sh          # Linux/macOS
.\run-with-docker-compose.ps1         # Windows (PowerShell)
```

The helper scripts wrap `docker compose up` with timestamped logs. To run it
directly:

```bash
docker compose up --build -d
docker compose logs -f
docker compose down
```

The compose stack's app container generates the Prisma client, runs
migrations, seeds the database, and only then starts the server — all as a
single `command:` chain — before dropping privileges to the non-root
`nestjs` user via `su-exec`.

## ⚙️ Environment Variables

| Variable            | Description                                                                     | Example                                          |
| -------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------- |
| `DATABASE_URL`       | MariaDB/MySQL connection string, used by the Prisma CLI (`migrate`, `generate`)   | `mysql://USER:PASS@HOST:PORT/DB`                 |
| `DATABASE_HOST`      | DB host, used by the runtime MariaDB driver adapter                              | `localhost`                                       |
| `DATABASE_USER`      | DB user, used by the runtime MariaDB driver adapter                              | `f1-companion`                                    |
| `DATABASE_PASSWORD`  | DB password, used by the runtime MariaDB driver adapter                          | `password`                                        |
| `DATABASE_NAME`      | DB name, used by the runtime MariaDB driver adapter                              | `f1-companion`                                    |
| `API_SECRET`         | Secret for signing session cookies                                               | `a-very-long-and-random-secret`                  |
| `ADMIN_USERNAME`     | Initial admin account username (seed script)                                     | `admin`                                           |
| `ADMIN_PASSWORD`     | Initial admin account password (seed script, hashed with argon2)                 | `supersecret`                                     |
| `ALLOWED_ORIGINS`    | Comma-separated CORS allowlist                                                   | `https://f1-companion.app,http://localhost:5173` |
| `CACHE_TTL`          | Response cache TTL in seconds                                                    | `300`                                             |
| `CACHE_MAX`          | Max entries held in the response cache                                            | `100`                                             |

The Prisma CLI (migrations, `prisma generate`) connects via `DATABASE_URL`;
the running application connects via the discrete `DATABASE_HOST`/`USER`/
`PASSWORD`/`NAME` variables through `@prisma/adapter-mariadb`. Both must point
at the same database.

## ✔️ Available Scripts

| Command               | Description                              |
| --------------------- | ------------------------------------------ |
| `npm run build`       | Build for production                      |
| `npm run start:dev`   | Start with hot-reloading                  |
| `npm run start:debug` | Start with the Node inspector attached     |
| `npm run start:prod`  | Start the built application                |
| `npm run lint`        | Lint with Biome (writes fixes)             |
| `npm run lint:check`  | Lint with Biome (check only, used in CI)   |
| `npm run format`      | Format with Biome                          |
| `npm run test`        | Run unit tests                             |
| `npm run test:watch`  | Run unit tests in watch mode               |
| `npm run test:debug`  | Run unit tests with the Node inspector attached |
| `npm run test:e2e`    | Run end-to-end tests                       |
| `npm run test:cov`    | Generate a coverage report                 |
| `npm run prisma:seed` | Seed the database                          |
| `npx prisma migrate`  | Create and apply migrations                |
| `npx prisma studio`   | Open the Prisma Studio GUI                 |

## 🧪 Testing

Jest covers both unit and end-to-end layers, with shared helpers in
`src/test-utils/` — a `PrismaService` mock factory built with `jest-when` and
reusable user fixtures — plus module mocks in `src/__mocks__/` (`uuid` is
mocked globally since it's an ESM-only package that trips up `ts-jest`).
Guards, filters, and interceptors have their own specs
(`roles.guard.spec.ts`, `http-exception.filter.spec.ts`,
`logging.interceptor.spec.ts`), so the cross-cutting layers are tested
independently of the resource modules they wrap.

```bash
npm run test          # unit
npm run test:e2e      # e2e (requires a running database)
npm run test:cov      # coverage report
```

The CI pipeline enforces a **minimum coverage threshold of 50%** across
statements, branches, functions, and lines (`jest.coverageThreshold` in
`package.json`). Merge requests dropping below it fail the pipeline.

## 🔄 CI/CD Pipeline

GitLab CI runs four job families, defined in `.gitlab/ci/`:

| Stage     | Job                  | What it does                                                                                                                                       |
| --------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `quality` | `lint`               | `biome ci` against the full source tree, reporting in GitLab's native format                                                                       |
| `test`    | `test:unit`          | Runs the Jest suite with coverage, publishing a Cobertura report GitLab renders inline on merge requests                                           |
| `build`   | `docker:build:main`  | Multi-stage image build on `main`, using registry layer caching (`BUILDKIT_INLINE_CACHE`), pushed as both `:latest` and `:$CI_COMMIT_SHORT_SHA`   |
| `scan`    | `container_scan`     | Builds the image again and scans it with Trivy — fails the pipeline on any `CRITICAL` vulnerability, reports `HIGH`/`CRITICAL` as a GitLab container-scanning artifact |

## 📄 API Documentation

With the application running, interactive Swagger UI is available at:

**<http://localhost:3000/docs>**

The spec is generated from decorators, so endpoint documentation, request
schemas, and auth requirements stay in sync with the code rather than
drifting from it. Cookie authentication (`connect.sid`) is wired into the
Swagger document itself, so authenticated endpoints can be exercised directly
from the browser after logging in once.

## 🤝 Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes, keeping tests and coverage intact.
4. Commit: `git commit -m 'Add some feature'`
5. Push: `git push origin feature/your-feature-name`
6. Open a merge request.

Pre-commit hooks run linting and formatting via Husky and Biome
(`biome check --write`) before every commit.

## 📜 License

Licensed under **LGPL-3.0-or-later**. See [LICENSE](LICENSE) for the full text.

## 🙌 Acknowledgments

- [NestJS](https://nestjs.com/) — progressive Node.js framework
- [Prisma](https://www.prisma.io/) — next-generation TypeScript ORM
- [Passport.js](http://www.passportjs.org/) — authentication middleware
- **Formula 1®** — all F1 trademarks and copyrights belong to Formula One Licensing BV. This project is educational and unaffiliated with the official Formula 1 organisation.
