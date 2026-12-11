# Security

Coromec collects health data from research participants. This page covers how to report a problem, how the system is protected, the rules every contributor follows, and what is not in place yet.

## Reporting a vulnerability

Do not open a public issue. Report it privately through GitHub: **Security → Report a vulnerability** on the repository (https://github.com/vikaspachisia/coromec/security/advisories/new). Include the steps to reproduce, but no real participant data. If you can't use GitHub, email the project lead.

## Security model

### Identity and de-identification

- Each participant is identified in health data only by a **random study ID** (`STUDY_ID_SYSTEM`), never by name or email.
- Only an **age band** is collected, never a date of birth. Research exports reduce zip codes to 3 digits and suppress small counts (under 11).
- Login details (email, password) belong to the Medplum `User`, separate from the research-visible `Patient`.

### Authentication

- Medplum handles sign-in: OAuth2 authorization code + PKCE for apps, and client credentials for scripts. Passwords are never handled by Coromec code.
- Staff accounts require MFA (configured with the Project setup).
- Tokens are managed by `MedplumClient`; Coromec code never stores them itself.

### Authorization

- Every role has an explicit Medplum **AccessPolicy**: participant (own compartment only), coordinator, researcher (read-only, de-identified), admin.
- Each policy has automated tests showing what it **cannot** read, such as another participant's data, or contact details for researchers.
- Bots run under their own ProjectMembership with only the access they need.

### Data in transit and at rest

- Shared environments serve TLS only, behind a reverse proxy. Postgres and Redis are never exposed outside the server.
- Disks and backups are encrypted, and backups are kept off-site ([deployment-guide.md](deployment-guide.md)).
- No PHI in browser storage, logs, error messages or push and email notifications. Notifications say only that something is waiting.

### Audit

Medplum writes `AuditEvent`s for reads, writes, exports and logins. Reviewing them, and storing them tamper-evidently, is the "Audit logging" work item.

### Code and supply chain

- **Signed commits only** on `main`, enforced by a GitHub ruleset. Keys are listed in `.github/allowed_signers` (set up with `npm run setup:signing`).
- Changes reach `main` only through reviewed PRs with passing CI. Force-push and deletion of `main` are blocked.
- CI fails on high or critical advisories in production dependencies (`npm audit`) and on leaked secrets (gitleaks over the full history).
- Dependencies are pinned and the lockfile is committed. npm install scripts run only for allow-listed packages (`allowScripts`).

## Rules for contributors

- **The repository is public.** Never commit secrets, credentials, certificates, `.env` files, database dumps, CLI profiles or participant data. If a secret is committed, **rotate it at once**: removing it from git history is not enough. Then tell the lead.
- **Made-up data only** outside production: tests, fixtures, screenshots and demos use made-up participants such as `CRM-TEST-0001`.
- **No PHI in logs or notifications.** Log resource ids and study IDs only.
- **Least privilege.** New roles or resources get an AccessPolicy, and a test showing what they cannot read.
- **Don't change shared servers by hand.** Questionnaires, Bots, Subscriptions and policies are code, reviewed in PRs.
- **Keep `@medplum/*` on one version**, and apply security releases promptly ([development-guide.md → Upgrade Medplum](development-guide.md#upgrade-medplum)).

## Local development stack

`docker-compose.yml` uses well-known local passwords. Only the Medplum API (8103) and app (3000) are published, on `127.0.0.1`; Postgres and Redis stay on the Docker network. It is for one developer's machine: never expose it to a network or reuse its passwords. Change the seeded super-admin password on first sign-in.

## Operational checklist (before real participant data)

- [ ] Ethics/IRB approval in place; the approved consent text is published as versioned documents
- [ ] HIPAA/GDPR/DPDP risk analysis done, with BAAs/DPAs signed with hosting and email providers
- [ ] TLS everywhere; only port 443 exposed; operator access by SSH key via VPN or bastion; MFA for staff
- [ ] Secrets in the vault; none in env files committed anywhere
- [ ] Backups encrypted and off-site, with a restore drill passed
- [ ] Monitoring and alerting live, including failed safety-alert Bot runs
- [ ] AccessPolicy tests passing for every role
- [ ] Independent penetration test done; criticals and highs fixed

## Current limitations

Status on 2026-12-11. Each limitation is a planned work item on the board.

- Only the local development stack exists. No shared dev or production environment yet, so no TLS, backups, monitoring or vault.
- The Coromec Project, its AccessPolicies, MFA for staff and open patient registration are not configured yet.
- No audit-log review or tamper-evident storage yet.
- No ethics/IRB approval yet, so **no real participant data may be collected**.
