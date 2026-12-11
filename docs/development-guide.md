# Development guide

## Toolchain

| Tool                                  | Version       | Where it is pinned                                         |
| ------------------------------------- | ------------- | ---------------------------------------------------------- |
| Node.js                               | 26.14.0       | `.nvmrc`, `mise.toml`, `engines` in `package.json`         |
| npm                                   | 12.2.3        | `mise.toml`                                                |
| TypeScript                            | 6.0.3         | root `package.json`                                        |
| Medplum (`@medplum/*`, Docker images) | 5.2.19        | every `package.json`, `docker-compose.yml`                 |
| React                                 | 19.3.1        | `apps/web/package.json`                                    |
| Mantine                               | 8.3.18        | `apps/web/package.json` (`@medplum/react` needs Mantine 8) |
| Vite / Vitest                         | 8.4.2 / 5.1.2 | `apps/web/package.json`, root `package.json`               |

All `@medplum/*` packages and the Medplum Docker images must be on **the same version**. Upgrade them together, in one PR.

With [mise](https://mise.jdx.dev): `mise trust`, then `mise run setup`. Without mise, install Node 26 yourself.

Docker Desktop runs the local Medplum stack.

## First-time setup

```sh
npm install
npm run medplum:up
```

`npm install` with npm 12 runs install scripts only for the packages listed in `allowScripts` in `package.json` (currently `esbuild`). It warns that it blocked `ssh2` and `cpu-features`, which come from `@medplum/bot-layer`. That package is used only to list the modules the Bot runtime already provides, so the warning is harmless.

### Commit signing (VS Code task, once per machine)

Every commit must be signed, so it shows as **Verified** on GitHub. In VS Code, run **Terminal > Run Task > Setup: git commit signing** (or `npm run setup:signing`). The task:

1. checks that git has your name and email. The email must be a verified email on your GitHub account.
2. creates an SSH signing key at `~/.ssh/coromec_signing_ed25519`, or reuses it. If an ssh-agent is running, it offers a passphrase. Without an agent, the key has no passphrase, because VS Code's commit button cannot ask for one.
3. configures git **for this repository only**: `gpg.format=ssh`, `user.signingkey`, `commit.gpgsign`, `tag.gpgsign`, `gpg.ssh.allowedSignersFile`. On Windows it also sets `gpg.ssh.program` to Windows' own OpenSSH.
4. adds your public key to `.github/allowed_signers`. Commit that line in your first PR.
5. signs and verifies a throwaway test commit.
6. adds the key to your GitHub account as a **Signing Key** through the `gh` CLI. It asks to grant `gh` the `admin:ssh_signing_key` permission, which opens a browser. Without `gh`, it prints the key and the link to add it by hand.

**Check: git commit signing** (`npm run setup:signing -- --check`) reports the state and changes nothing. After your first push, the commit should show **Verified** on GitHub.

To use a passphrase on Windows, start the agent once as administrator, then re-run the task:
`Get-Service ssh-agent | Set-Service -StartupType Automatic -PassThru | Start-Service`

### First run of Medplum

1. Wait until `docker compose ps` shows `coromec-medplum-server` as healthy (about a minute the first time, while it creates the database).
2. Open the Medplum app at http://localhost:3000 and sign in as the seeded super admin: `admin@example.com` / `medplum_admin`. **Change this password** (Profile > Security), even locally.
3. Create a Project called **Coromec** (super admin > Projects, or register a new project) and note its id.
4. In the Coromec Project, create a **ClientApplication** called `coromec-web` with redirect URI `http://localhost:5173/` and note its id.
5. Put both ids in `apps/web/.env`:
   ```sh
   MEDPLUM_BASE_URL=http://localhost:8103/
   MEDPLUM_CLIENT_ID=<client application id>
   MEDPLUM_PROJECT_ID=<project id>
   ```
   `apps/web/.env` is created from `.env.example` the first time the app starts. It is git-ignored.

To run Bots, the Project needs the `bots` feature: a super admin adds `"bots"` to the Project's `features` (Medplum app > Project > Details, or the Project resource). Create each Bot from the Medplum app (Project > Bots > New) or with `npx medplum bot create`. Those create the Bot's ProjectMembership, without which it cannot run. A plain `POST /fhir/R4/Bot` does not.

Participant self-registration also needs open patient registration and a default patient AccessPolicy on the Project. That is the "Medplum Project setup" work item. Until then, sign in with a staff account to try the app.

## Everyday commands

Run these from the repo root.

```sh
npm run medplum:up        # start Postgres, Redis, Medplum server (8103) and Medplum app (3000)
npm run medplum:logs      # follow the Medplum server log
npm run medplum:psql      # psql inside the Postgres container (no host port is published)
npm run medplum:down      # stop (data kept); `docker compose down -v` wipes it
npm run dev:web           # participant web app on http://localhost:5173

npm run check             # lint + format check + typecheck + tests, what CI runs
npm test                  # tests in every workspace
npm test -w @coromec/web  # one workspace (also @coromec/core, @coromec/fhir, @coromec/bots)
npm run format            # Prettier, writes changes
npm run build             # web production build, Bot bundles
```

## Workspaces

The workspaces are internal packages written in TypeScript. Each `package.json` points `exports` at `src/index.ts`, so nothing has to be built before another workspace can use it. Vite, Vitest and esbuild compile the TypeScript where it is used.

| Workspace       | Purpose                                                                                              | Depends on |
| --------------- | ---------------------------------------------------------------------------------------------------- | ---------- |
| `@coromec/core` | Pure logic: canonical URLs, identifiers, scores, flag rules, date windows. No I/O, no Medplum client | –          |
| `@coromec/fhir` | FHIR definitions as code (Questionnaires, ValueSets, CodeSystems, seed data)                         | core       |
| `@coromec/bots` | Medplum Bots; `build` bundles each into `dist/` for the VM-context runtime                           | core       |
| `@coromec/web`  | Participant web app                                                                                  | core       |

### Adding a workspace

1. Create `apps/<name>` or `packages/<name>` with a `package.json` named `@coromec/<name>` and a `tsconfig.json` that extends `../../tsconfig.base.json`.
2. Add it to `workspaces` in the root `package.json`.
3. Give it `typecheck` and `test` scripts so that `npm run check` and CI cover it.

## Conventions

- **TypeScript strict** everywhere. Use `import type` for types (lint enforces it).
- **Formatting:** Prettier (120 columns, single quotes). **Linting:** ESLint with typescript-eslint and React Hooks.
- **Files:** lowercase-hyphenated for modules (`fhir-urls.ts`), PascalCase for React components (`HomePage.tsx`). Tests sit next to the code as `*.test.ts(x)`.
- **FHIR URLs and identifier systems** come from `@coromec/core` (`CANONICAL_BASE`, `STUDY_ID_SYSTEM`, `questionnaireUrl()`). Never type them inline.
- **Rules are pure functions in `@coromec/core`**, versioned and unit-tested at every boundary. Bots and apps only call them.
- **No PHI** in logs, test fixtures, browser `localStorage`, screenshots or push notifications. Use the study ID or resource ids, and synthetic data in tests.
- **Web tests** render with `renderWithProviders()` (`apps/web/src/test/render.tsx`) against `MockClient` from `@medplum/mock`. Bot tests call `handler()` with a `MockClient`.

## Branches and pull requests

- Branch from `main` as `<type>/<short-name>`, for example `feat/step-6-symptoms` or `fix/consent-version`.
- One project item per PR where you can. Fill in the PR template, including the item's acceptance criteria.
- CI (`.github/workflows/ci.yml`) must pass: lint, format, typecheck, tests, build, `npm audit` (production dependencies, high and above) and a gitleaks secret scan.
