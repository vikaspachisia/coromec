# Deployment

Coromec runs on a **self-hosted Medplum** server. Only the local stack exists today. The shared dev and production environments are planned work items and depend on the infrastructure ADR. This guide describes what exists, what each environment must provide, and the procedures that apply to all of them.

## Environments

| Environment      | Status                                                   | Purpose                                                           | Data         |
| ---------------- | -------------------------------------------------------- | ----------------------------------------------------------------- | ------------ |
| **Local**        | Available                                                | One developer's machine (`docker-compose.yml`)                    | Made-up only |
| **Dev** (shared) | Planned: "Stand up the self-hosted Medplum dev server"   | Integration, demos, pilot rehearsal                               | Made-up only |
| **Production**   | Planned: "Production Medplum environment with hardening" | Real participants, after ethics approval and the launch checklist | Real (PHI)   |

## Components

Each environment runs the same pieces. Pin every image to the same Medplum version as the `@medplum/*` packages.

| Component              | Image / build                                          | Notes                                                         |
| ---------------------- | ------------------------------------------------------ | ------------------------------------------------------------- |
| Medplum server         | `medplum/medplum-server:<version>`                     | FHIR API, auth, Bots (`MEDPLUM_VM_CONTEXT_BOTS_ENABLED=true`) |
| Medplum app            | `medplum/medplum-app:<version>`                        | Admin UI for staff and operators                              |
| PostgreSQL             | `postgres:16`                                          | Medplum's database; never exposed outside the server          |
| Redis-compatible cache | `valkey/valkey`                                        | Sessions, jobs, Subscriptions                                 |
| Binary storage         | Filesystem or MinIO                                    | Uploaded documents (for example EKG images)                   |
| Participant web app    | `npm run build -w @coromec/web`, then `apps/web/dist/` | Static files served by the reverse proxy                      |
| Reverse proxy          | Caddy or nginx                                         | TLS, domains, security headers                                |
| Email relay            | To be chosen in the ADR                                | Verification, password reset, reminders                       |

## Local

```sh
npm run medplum:up     # Medplum API http://localhost:8103, app http://localhost:3000
npm run medplum:down   # stop, keeping data
docker compose down -v # stop and wipe all local data
```

First-run steps (Project, client app, `apps/web/.env`) are in [development-guide.md → First run of Medplum](development-guide.md#first-run-of-medplum).

## Shared dev and production (planned)

These will live in `deploy/`, following kason-budget's pattern: a `compose.yml`, plus one env file per environment (`.env.dev.example`, `.env.production.example`; the real files are git-ignored), with secrets from the vault. Before an environment counts as ready, it must have:

- **Domains and TLS**, for example `api.`, `app.` and the participant site under coromec.org, with only port 443 exposed.
- **Pinned images** at the repository's Medplum version, with `MEDPLUM_ALLOWED_ORIGINS` limited to the environment's own sites.
- **Secrets** (database, Redis, client secrets, email relay) from the vault.
- **Email:** SPF, DKIM and DMARC for coromec.org.
- **Backups:** continuous WAL archiving plus nightly base backups (pgBackRest), encrypted and off-site, plus binary storage, kept for 30 daily and 12 monthly copies. A restore drill must pass before real data arrives.
- **Monitoring:** host, Postgres, Redis and Medplum metrics; uptime and certificate expiry; alerts on backup and Bot failures.
- **Production only:** a hardened OS, encrypted disks, operator access through a VPN or bastion, the [SECURITY.md](SECURITY.md#operational-checklist-before-real-participant-data) checklist complete, and the go-live checklist on the board.

## Configuration reference (Medplum server)

The settings used in `docker-compose.yml`. Shared environments set the same keys from their env file and vault.

| Setting                                            | Local value                                   | Notes                                                             |
| -------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------- |
| `MEDPLUM_BASE_URL`                                 | `http://localhost:8103/`                      | Public API URL (`https://api.…` in shared environments)           |
| `MEDPLUM_APP_BASE_URL`                             | `http://localhost:3000/`                      | Medplum app URL                                                   |
| `MEDPLUM_STORAGE_BASE_URL`                         | `http://localhost:8103/storage/`              | Binary download URL                                               |
| `MEDPLUM_DATABASE_*`                               | host `postgres`, db `medplum`                 | Password from the vault in shared environments                    |
| `MEDPLUM_REDIS_*`                                  | host `redis`                                  | Password from the vault in shared environments                    |
| `MEDPLUM_BINARY_STORAGE`                           | `file:./binary/`                              | Filesystem, or an S3-compatible store (MinIO)                     |
| `MEDPLUM_SUPPORT_EMAIL`                            | `"Coromec" <support@coromec.org>`             | Sender for system emails                                          |
| `MEDPLUM_VM_CONTEXT_BOTS_ENABLED`                  | `true`                                        | Bots run inside the server (no AWS Lambda)                        |
| `MEDPLUM_DEFAULT_BOT_RUNTIME_VERSION`              | `vmcontext`                                   |                                                                   |
| `MEDPLUM_ALLOWED_ORIGINS`                          | `http://localhost:5173,http://localhost:3000` | Browser origins allowed by CORS; the environment's own sites only |
| `MEDPLUM_MAX_JSON_SIZE` / `MEDPLUM_MAX_BATCH_SIZE` | `1mb` / `50mb`                                |                                                                   |
| `MEDPLUM_INTROSPECTION_ENABLED`                    | `true`                                        |                                                                   |
| `MEDPLUM_SHUTDOWN_TIMEOUT_MILLISECONDS`            | `30000`                                       | Graceful shutdown                                                 |

The participant web app needs `MEDPLUM_BASE_URL`, `MEDPLUM_CLIENT_ID`, `MEDPLUM_PROJECT_ID` and optionally `RECAPTCHA_SITE_KEY` at build time ([development-guide.md → Configuration](development-guide.md#configuration)).

## Publishing FHIR definitions and Bots

Questionnaires, ValueSets, Subscriptions and Bots are code. They are published to an environment by scripts from a reviewed commit on `main`, never edited by hand on a shared server:

- **Questionnaires:** the publish script from the "Questionnaires as code" item (`npm run fhir:publish -- --env <env>`, still to come).
- **Bots:** `npm run bots:build`, then `npx medplum bot deploy <name> -p <env>` ([fhir-guide.md → Bots](fhir-guide.md#bots)).

## Upgrading Medplum

1. Upgrade in the repository first ([development-guide.md → Upgrade Medplum](development-guide.md#upgrade-medplum)) and merge the PR.
2. Back up, then pull the new images on **dev**, restart, and smoke-test: sign in, submit a check-in, and run the Bots.
3. Repeat on production in a maintenance window, with the backup and rollback plan from the runbook.

Check Medplum releases monthly and apply security releases promptly.
