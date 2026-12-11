# Coromec

Coromec is a COVID-19 participant registry. A participant consents, registers with a de-identified study ID, completes a one-time baseline (demographics, prevention, pre-existing conditions) and then checks in daily for 7, 14 or 30 days (tests, symptoms, vitals, mental health). Coordinators act on safety flags; researchers get de-identified data.

It is built on the open-source [Medplum](https://www.medplum.com) FHIR platform, self-hosted. The requirements come from the Coromec registry workflow (steps S, 1–9, F). The plan and work items are in the [Coromec GitHub project](https://github.com/users/vikaspachisia/projects/3).

## Repository layout

| Path                 | What it is                                                                       |
| -------------------- | -------------------------------------------------------------------------------- |
| `apps/web`           | Participant web app: React + Mantine + `@medplum/react`                          |
| `packages/core`      | Shared, platform-agnostic logic (identifiers, scoring, flag rules); no I/O       |
| `packages/fhir`      | FHIR definitions as code: Questionnaires, ValueSets, CodeSystems, seed resources |
| `packages/bots`      | Medplum Bots: server-side logic run by Subscriptions and schedules               |
| `docker-compose.yml` | Local Medplum stack (Postgres, Redis, Medplum server and app)                    |
| `deploy/`            | Shared dev and production deployment (coming with the platform items)            |
| `docs/`              | Architecture, development guide, ADRs, security, contributing                    |

## Quick start

Needs Node 26 (see `.nvmrc`; `mise` installs it) and Docker Desktop.

```sh
npm install
npm run medplum:up      # Medplum API http://localhost:8103, Medplum app http://localhost:3000
npm run dev:web         # participant web app http://localhost:5173
npm run check           # lint, format, typecheck, tests
```

Setting up the Coromec Project inside Medplum (first sign-in, client app, project ID) is described in [docs/development-guide.md](docs/development-guide.md).

## Documentation

- [Development guide](docs/development-guide.md): setup, commands, conventions
- [Architecture](docs/architecture.md): how Coromec maps onto Medplum and FHIR
- [Architecture decisions](docs/adr/README.md)
- [Contributing](docs/CONTRIBUTING.md) and [Security](docs/SECURITY.md)
