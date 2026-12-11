# Coromec

Coromec is a COVID-19 participant registry. A participant consents, registers with a de-identified study ID, completes a one-time baseline (demographics, prevention, pre-existing conditions), and then checks in daily for 7, 14 or 30 days: tests, symptoms, vitals and mental health. Coordinators act on safety flags, and researchers get de-identified data.

## Features

The planned product, built step by step from the Coromec registry workflow (steps S, 1–9, F):

- **Consent and registration:** versioned privacy terms and informed consent; a random study ID instead of a name
- **Baseline:** demographics (age band only), prevention habits, smoking and vaping, chronic conditions and medications
- **Daily follow-up** for 7, 14 or 30 days: COVID-19 tests, symptoms, vitals, GAD-7 and PHQ-9, with "No change from yesterday"
- **Safety:** immediate "seek care now" messages for red-flag symptoms and vitals; coordinator alerts for those, for positive PCR tests and for PHQ-9 item 9
- **Coordinator console:** alerts queue, participant adherence, follow-up management
- **Research:** reports with small-cell suppression, and de-identified exports
- **Apps:** web first, then iOS and Android

Track progress on the [project board](https://github.com/users/vikaspachisia/projects/3) and in [docs/roadmap.md](docs/roadmap.md).

## Technology

- **Platform:** [Medplum](https://www.medplum.com) 5.2.19, self-hosted (FHIR R4 API, auth, access policies, Subscriptions, Bots), on PostgreSQL and Valkey/Redis
- **Participant web app:** React 19, Mantine 8, `@medplum/react`, Vite
- **Server logic:** Medplum Bots in TypeScript, bundled with esbuild
- **Forms:** FHIR Questionnaires kept as code
- **Tooling:** npm workspaces, TypeScript 6, Vitest, ESLint, Prettier, mise, Docker Compose, GitHub Actions

| Path                 | What it is                                                                       |
| -------------------- | -------------------------------------------------------------------------------- |
| `apps/web`           | Participant web app                                                              |
| `packages/core`      | Shared, platform-agnostic logic (identifiers, scoring, flag rules); no I/O       |
| `packages/fhir`      | FHIR definitions as code: Questionnaires, ValueSets, CodeSystems, seed resources |
| `packages/bots`      | Medplum Bots: server-side logic run by Subscriptions and schedules               |
| `docker-compose.yml` | Local Medplum stack                                                              |
| `deploy/`            | Shared dev and production deployment (planned)                                   |
| `docs/`              | Guides and ADRs                                                                  |

## Quick start

Needs Node 26 (`.nvmrc`; `mise` installs it), Docker Desktop and VS Code.

```sh
npm install
npm run medplum:up      # Medplum API http://localhost:8103, Medplum app http://localhost:3000
npm run dev:web         # participant web app http://localhost:5173
npm run check           # lint, format, typecheck, tests
```

Before your first commit, run the VS Code task **Setup: git commit signing** (`Ctrl+Shift+P` → **Tasks: Run Task**). `main` accepts signed commits only. First-time Medplum setup is in [docs/development-guide.md](docs/development-guide.md#first-run-of-medplum).

## Documentation

| Guide                                          | For                                                               |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| [Onboarding guide](docs/onboarding-guide.md)   | New team members: first week, learning path, how we work          |
| [Development guide](docs/development-guide.md) | Workstation setup, commands, conventions, common changes          |
| [FHIR and Medplum guide](docs/fhir-guide.md)   | Coromec's FHIR conventions, Questionnaires, Bots, calling the API |
| [Architecture](docs/architecture.md)           | How Coromec maps onto Medplum and FHIR; where logic lives         |
| [Deployment](docs/deployment-guide.md)         | Environments, components, configuration, upgrades                 |
| [Security](docs/SECURITY.md)                   | Reporting, security model, contributor rules, limitations         |
| [Troubleshooting](docs/troubleshooting.md)     | Known problems and fixes                                          |
| [Contributing](docs/CONTRIBUTING.md)           | Workflow, conventions, PR checklist                               |
| [Roadmap](docs/roadmap.md)                     | Status and phases                                                 |
| [Architecture decisions](docs/adr/README.md)   | ADRs                                                              |

## Project status

Early development (0.1.0): foundations are in place, and the workflow steps are being built. Coromec has **no ethics approval yet and must not collect real participant data**. See [docs/roadmap.md](docs/roadmap.md).

## License

No license has been chosen yet. Until one is added, all rights are reserved.
