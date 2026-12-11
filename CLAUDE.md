# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Coromec is a COVID-19 participant registry built on a self-hosted Medplum (FHIR R4) server. It is an npm-workspaces TypeScript monorepo:

- `apps/web`: participant web app (React 19, Mantine 8, `@medplum/react`, Vite)
- `packages/core`: pure shared logic
- `packages/fhir`: FHIR definitions as code
- `packages/bots`: Medplum Bots

Requirements come from the Coromec registry workflow (steps S, 1–9, F). Each step is a work item in the GitHub project https://github.com/users/vikaspachisia/projects/3. This is a new product: there is no legacy system to migrate from or stay compatible with.

`README.md` is the overview. `docs/` holds:

- `development-guide.md`: setup, commands, conventions, version table
- `architecture.md`: Medplum/FHIR mapping and where logic lives
- `adr/`: decisions
- `SECURITY.md`, `CONTRIBUTING.md`

Update the matching doc when commands, configuration or behaviour change.

## Commands

From the repo root (Node 26, Docker Desktop):

```sh
npm install
npm run medplum:up         # local Medplum: API http://localhost:8103, app http://localhost:3000
npm run dev:web            # http://localhost:5173
npm run check              # lint + format:check + typecheck + test (what CI runs, plus build/audit/gitleaks)
npm test -w @coromec/core  # one workspace: @coromec/core | fhir | bots | web
npm run build              # web build + Bot bundles
```

## Rules

- Workspaces are TypeScript-source packages (`exports` → `src/index.ts`); there is no build step between them. ESM everywhere, `moduleResolution: bundler`, imports without extensions. Bots are bundled to CommonJS by `packages/bots/esbuild-script.mjs`, which the VM-context Bot runtime requires.
- All `@medplum/*` packages and the Medplum images in `docker-compose.yml` stay on one exact version (currently 5.2.19). `@medplum/react` requires Mantine 8.
- Rules, scores and thresholds are pure functions in `@coromec/core`, versioned and unit-tested at boundaries. Bots and apps call them and never re-implement them.
- Canonical URLs and identifier systems come from `@coromec/core` (`CANONICAL_BASE`, `STUDY_ID_SYSTEM`, `questionnaireUrl()`).
- Questionnaires live in `packages/fhir/src/questionnaires/`, one per workflow step, and are added to the `questionnaires` list. Never edit them by hand on a server.
- Health data is keyed by the study ID. No PHI in logs, fixtures, browser storage or notifications. Tests use synthetic data. The repo is public, so no secrets.
- Web tests use `renderWithProviders()` with `MockClient` from `@medplum/mock`; Bot tests call `handler()` with `MockClient`. Only `MEDPLUM_*` and `RECAPTCHA_*` env vars reach the browser (`apps/web/vite.config.ts`).
- npm 12 runs install scripts only for packages in `allowScripts` (root `package.json`). The warnings about `ssh2` and `cpu-features` from `@medplum/bot-layer` are expected.
- Commits are signed with SSH keys. `tools/setup/git-signing.mjs` (VS Code task "Setup: git commit signing", `npm run setup:signing`) configures this repository only, and `.github/allowed_signers` lists the contributors' keys.
