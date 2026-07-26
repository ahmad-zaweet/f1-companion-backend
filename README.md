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
![Jest](https://img.shields.io/badge/-jest-%23C21325?style=for-the-badge&logo=jest&logoColor=white)

## Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
  - [Request Lifecycle](#request-lifecycle)
  - [Authorization Model](#authorization-model)
  - [Rate Limiting Tiers](#rate-limiting-tiers)
- [API Surface](#-api-surface)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#-prerequisites)
  - [Local Development Setup](#-local-development-setup)
  - [Running with Docker](#-running-with-docker)
- [Environment Variables](#-environment-variables)
- [Available Scripts](#-available-scripts)
- [Testing](#-testing)
- [API Documentation](#-api-documentation)
- [Contributing](#-contributing)
- [License](#-license)
- [Acknowledgments](#-acknowledgments)

---

## 📖 Overview

The **F1® Companion Backend API** is a versioned, production-shaped REST API
serving Formula 1® data — races, drivers, teams, circuits, competitions,
standings, and lineups.

It is built on NestJS with Prisma over MariaDB, and the engineering focus is
less on the domain than on the layers around it: role-based authorization
enforced at the route level, centralised exception translation so database
errors never leak as 500s, tiered rate limiting, security headers, health
probes, and a CI pipeline that fails on coverage regression.

Every module follows the same controller → service → repository shape, so adding
a resource is mechanical rather than architectural.

## ✨ Key Features

- **Role-Based Access Control** — a custom `@Roles()` decorator paired with a `RolesGuard` resolves required roles via NestJS's `Reflector` and authorizes per-handler or per-controller. <!-- rumdl-disable-line MD013 -->
- **Session-Based Authentication** — Passport local strategy with a session serializer, backed by guards for authenticated and login flows.
- **Defensive Request Validation** — a global `ValidationPipe` with `forbidUnknownValues: true`, rejecting payloads carrying unexpected fields rather than silently ignoring them, plus implicit type conversion for query and param coercion.
- **Centralised Error Translation** — an `HttpExceptionFilter` for application errors and a dedicated **Prisma exception filter** mapping ORM-level failures (unique constraint violations, missing records) onto correct HTTP semantics.
- **Structured Request Logging** — a `LoggingInterceptor` applied globally, alongside `ClassSerializerInterceptor` for response shaping and field exclusion.
- **Tiered Rate Limiting** — three independent throttle windows (burst, sustained, and long-window) rather than a single blanket limit.
- **Security Headers** — Helmet middleware configured at bootstrap.
- **Health Probes** — a Terminus-backed `/health` endpoint for container orchestration and uptime checks.
- **URI Versioning** — all routes namespaced under a global `api` prefix with explicit URI-based versioning, so breaking changes ship as a new version rather than a mutation.
- **Interactive Documentation** — Swagger/OpenAPI generated from decorators, served with a themed UI.
- **Coverage-Gated CI** — the pipeline enforces a minimum coverage threshold across statements, branches, functions, and lines; merge requests that regress below it fail.

## 🏗 Architecture

### Request Lifecycle

```mermaid
flowchart LR
    REQ([Request]) --> H[Helmet<br/>security headers]
    H --> T[ThrottlerGuard<br/>tiered rate limits]
    T --> A[AuthenticatedGuard /<br/>RolesGuard<br/>authn + authz]
    A --> V[ValidationPipe<br/>validate + transform,<br/>reject unknown fields]
    V --> L[LoggingInterceptor<br/>structured request logging]
    L --> C[Controller]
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
response, rather than surfacing as an unhandled error.

### Authorization Model

Roles are defined as a Prisma enum and attached to routes declaratively:

```ts
@Roles(Role.ADMIN)
@UseGuards(AuthenticatedGuard, RolesGuard)
@Post()
create(@Body() dto: CreateTeamDto) { ... }
```

`RolesGuard` reads the metadata set by `@Roles()` using `Reflector.getAllAndOverride`, checking handler-level metadata first and falling back to the controller. Routes without the decorator are unrestricted by design — authorization is opt-in and explicit, never implied.

### Rate Limiting Tiers

| Tier     | Window | Limit        | Purpose           |
| -------- | ------ | ------------ | ----------------- |
| `short`  | 2s     | 3 requests   | Burst suppression |
| `medium` | 10s    | 20 requests  | Sustained abuse   |
| `long`   | 60s    | 100 requests | Overall quota     |

## 🔌 API Surface

| Resource            | Path                     |
| ------------------- | ------------------------ |
| Authentication      | `/auth`                  |
| Users               | `/users`                 |
| Teams               | `/teams`                 |
| Drivers             | `/drivers`               |
| Circuits            | `/circuits`              |
| Races               | `/races`                 |
| Competitions        | `/competitions`          |
| Driver Standings    | `/drivers-standings`     |
| Team Standings      | `/teams-standings`       |
| Team–Driver Lineups | `/teams-drivers-lineups` |
| Analytics           | `/analytics`             |
| Health              | `/health`                |

All resources sit behind the global `api` prefix with URI versioning.

## 📂 Project Structure

```text
f1-companion-backend/
├── data/
│   └── seed-data/            # JSON fixtures for database seeding
├── prisma/
│   ├── schema/               # Schema split per model
│   ├── migrations/           # Migration history
│   └── seed.ts               # Seeding script
├── src/
│   ├── main.ts               # Bootstrap: pipes, filters, interceptors, helmet, swagger
│   ├── app.module.ts         # Root module, throttler configuration
│   ├── auth/                 # Strategies, guards, roles decorator, session serializer
│   ├── common/
│   │   ├── filters/          # HTTP + Prisma exception filters
│   │   ├── interceptors/     # Logging interceptor
│   │   └── prisma.service.ts # Prisma client lifecycle
│   ├── health/               # Terminus health checks
│   ├── analytics/            # Aggregate query endpoints
│   ├── base-dto/             # Shared DTO primitives
│   ├── circuits/ drivers/ races/ teams/ competitions/
│   ├── drivers-standings/ teams-standings/ teams-drivers-lineups/
│   ├── users/
│   ├── test-utils/           # Shared test helpers
│   └── __mocks__/            # Module mocks
├── test/
│   └── app.e2e-spec.ts       # End-to-end suite
├── .gitlab/ci/               # Pipeline job definitions
├── .husky/                   # Pre-commit hooks
├── biome.json                # Lint + format configuration
├── docker-compose.yml
└── Dockerfile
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
# Point DATABASE_URL at the compose service:
# DATABASE_URL="mysql://f1-companion:password@db:3306/f1-companion"

./run-with-docker-compose.sh          # Linux/macOS
.\run-with-docker-compose.ps1         # Windows (PowerShell)
```

The helper scripts wrap `docker compose up` with timestamped logs. To run it directly:

```bash
docker compose up --build -d
docker compose logs -f
docker compose down
```

## ⚙️ Environment Variables

| Variable         | Description                            | Example                          |
| ---------------- | -------------------------------------- | -------------------------------- |
| `DATABASE_URL`   | MariaDB/MySQL connection string        | `mysql://USER:PASS@HOST:PORT/DB` |
| `API_SECRET`     | Secret for signing session IDs         | `a-very-long-and-random-secret`  |
| `ADMIN_USERNAME` | Initial admin account username         | `admin`                          |
| `ADMIN_PASSWORD` | Initial admin account password         | `supersecret`                    |
| `ADMIN_ROLE`     | Initial admin role (`ADMIN` or `USER`) | `ADMIN`                          |

## ✔️ Available Scripts

| Command               | Description                 |
| --------------------- | --------------------------- |
| `npm run build`       | Build for production        |
| `npm run start:dev`   | Start with hot-reloading    |
| `npm run start:prod`  | Start the built application |
| `npm run lint`        | Lint with Biome             |
| `npm run format`      | Format with Biome           |
| `npm run test`        | Run unit tests              |
| `npm run test:e2e`    | Run end-to-end tests        |
| `npm run test:cov`    | Generate a coverage report  |
| `npm run prisma:seed` | Seed the database           |
| `npx prisma migrate`  | Create and apply migrations |
| `npx prisma studio`   | Open the Prisma Studio GUI  |

## 🧪 Testing

Jest covers both unit and end-to-end layers, with shared helpers in
`src/test-utils/` and module mocks in `src/__mocks__/`. Guards, filters, and
interceptors have their own specs — `roles.guard.spec.ts`,
`http-exception.filter.spec.ts`, and `logging.interceptor.spec.ts` — so the
cross-cutting layers are tested independently of the resource modules they wrap.

```bash
npm run test          # unit
npm run test:e2e      # e2e (requires a running database)
npm run test:cov      # coverage report
```

The CI pipeline enforces a **minimum coverage threshold** across statements,
branches, functions, and lines. Merge requests dropping below it fail the
pipeline.

## 📄 API Documentation

With the application running, interactive Swagger UI is available at:

**<http://localhost:3000/docs>**

The spec is generated from decorators, so endpoint documentation, request
schemas, and auth requirements stay in sync with the code rather than drifting
from it.

## 🤝 Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes, keeping tests and coverage intact.
4. Commit: `git commit -m 'Add some feature'`
5. Push: `git push origin feature/your-feature-name`
6. Open a merge request.

Pre-commit hooks run linting and formatting via Husky and Biome.

## 📜 License

Licensed under **LGPL-3.0-or-later**. See [LICENSE](LICENSE) for the full text.

## 🙌 Acknowledgments

- [NestJS](https://nestjs.com/) — progressive Node.js framework
- [Prisma](https://www.prisma.io/) — next-generation TypeScript ORM
- [Passport.js](http://www.passportjs.org/) — authentication middleware
- **Formula 1®** — all F1 trademarks and copyrights belong to Formula One Licensing BV. This project is educational and unaffiliated with the official Formula 1 organisation.
