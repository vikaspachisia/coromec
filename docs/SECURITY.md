# Security

Coromec handles health data from research participants. These rules apply to all code, configuration and conversations about the project.

## Reporting a vulnerability

Do not open a public issue. Email the project lead, or use GitHub's private vulnerability reporting on this repository.

## Rules for contributors

- **This repository is public.** Never commit secrets, credentials, certificates, `.env` files, database dumps or participant data. CI runs a gitleaks scan on every PR. If a secret is committed, rotate it at once: removing it from git history is not enough.
- **Synthetic data only** outside production: tests, fixtures, screenshots and demos use made-up participants.
- **No PHI in logs or notifications.** Log resource ids and study IDs, never names, emails, answers or values. Push and email notifications say only that something is waiting ("Your check-in is ready").
- **No PHI in browser storage.** The Medplum client manages tokens. Do not put health data in `localStorage` or `sessionStorage`.
- **Least privilege.** Every role gets an explicit Medplum `AccessPolicy`, with tests showing what it cannot read.
- **Dependencies:** CI fails on high or critical advisories in production dependencies. Keep `@medplum/*` on one version.

## Local development stack

`docker-compose.yml` uses well-known local passwords and binds every port to `127.0.0.1`. It is for one developer's machine only. Never expose it to a network or reuse its passwords. The shared dev and production environments get their secrets from the team vault (see the "Secrets management" work item).
