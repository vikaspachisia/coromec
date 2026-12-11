# deploy/

Shared environments (dev, then production) will be defined here, following kason-budget's pattern: `compose.yml`, plus one env file per environment (`.env.dev.example`, `.env.production.example`; real env files are git-ignored).

This folder is filled in by these project items:

- **ADR: self-hosted infrastructure target**: where and how Coromec runs
- **Stand up the self-hosted Medplum dev server**: TLS reverse proxy, pinned Medplum images, secrets from the vault
- **Production Medplum environment with hardening**, **Backups and disaster recovery**, **Monitoring, logging and alerting**

For local development, use `docker-compose.yml` at the repo root instead.
