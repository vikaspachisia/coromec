# Development guide

How to set up a workstation and work on the code. New to the project? Start with [onboarding-guide.md](onboarding-guide.md), which walks through this guide in order.

## Workstation setup

### Prerequisites

| Tool                         | Notes                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------ |
| Git                          | On Windows: Git for Windows (includes Git Bash)                                            |
| [mise](https://mise.jdx.dev) | Installs the pinned Node and npm from `mise.toml`. Alternatively, install Node 26 yourself |
| Docker Desktop               | Runs the local Medplum stack. Must be running before `npm run medplum:up`                  |
| VS Code                      | With the recommended extensions (below)                                                    |
| GitHub CLI (`gh`)            | `gh auth login`; the commit-signing task uses it                                           |

Windows, macOS and Linux all work. Commands in the docs use POSIX shell syntax, which runs in Git Bash on Windows.

### Clone and install

```sh
git clone https://github.com/vikaspachisia/coromec.git
cd coromec
mise trust && mise install   # once, and again after mise.toml changes
npm install
```

npm 12 runs install scripts only for the packages listed in `allowScripts` in `package.json` (currently `esbuild`). It warns that it blocked `ssh2` and `cpu-features`, which come from `@medplum/bot-layer`. That package is only used to list the modules the Bot runtime provides, so the warning is harmless.

### Editor

Open the repository folder in VS Code and accept the **recommended extensions** (`.vscode/extensions.json`): ESLint, Prettier, Vitest, EditorConfig, Docker, and GitHub Pull Requests. The shared settings (`.vscode/settings.json`) format on save with Prettier, apply ESLint fixes on save, and use the workspace's TypeScript version.

Tasks are run with `Ctrl+Shift+P` (`Cmd+Shift+P` on macOS) → **Tasks: Run Task**:

| Task                                      | Does                                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------------------- |
| **Setup: git commit signing**             | One-time signing setup (below)                                                        |
| **Check: git commit signing**             | Reports the signing setup, changes nothing                                            |
| **Medplum: start** / **Medplum: stop**    | `npm run medplum:up` / `medplum:down`                                                 |
| **Dev: participant web app**              | `npm run dev:web` on http://localhost:5173                                            |
| **Check: lint, format, typecheck, tests** | `npm run check`, also the default _test_ task (`Ctrl+Shift+P` → Tasks: Run Test Task) |

### Commit signing

Every commit must be signed: the ruleset on `main` rejects unsigned commits. Run **Setup: git commit signing** once per machine (or `npm run setup:signing`). The task:

1. Checks that git has your name and email. The email must be a verified email on your GitHub account.
2. Creates an SSH signing key at `~/.ssh/coromec_signing_ed25519`, or reuses it. If an ssh-agent is running, it offers a passphrase. Without an agent, the key has no passphrase, because VS Code's commit button cannot ask for one.
3. Configures git **for this repository only**: `gpg.format=ssh`, `user.signingkey`, `commit.gpgsign`, `tag.gpgsign`, `gpg.ssh.allowedSignersFile`. On Windows it also sets `gpg.ssh.program` to Windows' own OpenSSH.
4. Adds your public key to `.github/allowed_signers`. Commit that line in your first PR.
5. Signs and verifies a throwaway test commit.
6. Adds the key to your GitHub account as a **Signing Key** through `gh`. It asks to grant `gh` the `admin:ssh_signing_key` permission, which opens a browser. Without that permission it prints the key and the link, and reports a problem until the key is on GitHub.

The task must end with "Commit signing is set up". **Check: git commit signing** (`npm run setup:signing -- --check`) re-checks at any time. To use a passphrase on Windows, start the agent once as administrator, then re-run the task:
`Get-Service ssh-agent | Set-Service -StartupType Automatic -PassThru | Start-Service`

### First run of Medplum

1. Run **Medplum: start** (or `npm run medplum:up`). Wait until `docker compose ps` shows `coromec-medplum-server` as healthy; the first start takes a minute or two while it creates the database.
2. Open the Medplum app at http://localhost:3000 and sign in as the seeded super admin, `admin@example.com` / `medplum_admin`. Change that password from your profile, even locally.
3. Create a Project called **Coromec** and note its id.
4. In the Coromec Project, create a **ClientApplication** called `coromec-web` with the redirect URI `http://localhost:5173/`, and note its id.
5. Put both ids in `apps/web/.env`. That file is created from `.env.example` the first time the web app starts, and it is git-ignored.
   ```sh
   MEDPLUM_BASE_URL=http://localhost:8103/
   MEDPLUM_CLIENT_ID=<client application id>
   MEDPLUM_PROJECT_ID=<project id>
   ```
6. To run Bots, a super admin adds `bots` to the Project's `features`. Create Bots with `medplum bot create` or in the Medplum app, which also create the Bot's ProjectMembership; a plain `POST /fhir/R4/Bot` doesn't, and that Bot can't run. Details are in [fhir-guide.md → Bots](fhir-guide.md#bots).

Participant self-registration also needs open patient registration and a default patient AccessPolicy on the Project (the "Medplum Project setup" item). Until then, sign in with a staff account.

### Tool versions

| Tool                                       | Version          | Pinned in                                                     |
| ------------------------------------------ | ---------------- | ------------------------------------------------------------- |
| Node.js                                    | 26.14.0          | `.nvmrc`, `mise.toml` (`engines` in `package.json`: >= 22.18) |
| npm                                        | 12.2.3           | `mise.toml`                                                   |
| TypeScript                                 | 6.0.3            | root `package.json`                                           |
| Medplum (`@medplum/*`, CLI, Docker images) | 5.2.19           | every `package.json`, `docker-compose.yml`                    |
| PostgreSQL / Valkey (local)                | 16 / 8.1.11      | `docker-compose.yml`                                          |
| React                                      | 19.3.1           | `apps/web/package.json`                                       |
| Mantine                                    | 8.3.18           | `apps/web/package.json` (`@medplum/react` needs Mantine 8)    |
| React Router                               | 8.5.4            | `apps/web/package.json`                                       |
| Vite / Vitest                              | 8.4.2 / 5.1.2    | `apps/web/package.json`, root `package.json`                  |
| ESLint / Prettier                          | 10.16.0 / 3.10.2 | root `package.json`                                           |
| esbuild                                    | 0.28.2           | `packages/bots/package.json`, `allowScripts`                  |

Update this table in the same PR as any version change. All `@medplum/*` packages and the Medplum images move together (see [Upgrade Medplum](#upgrade-medplum)).

## Working on the code

### Repository layout

```
apps/web/                   participant web app (React, Mantine, @medplum/react, Vite)
  src/main.tsx              MedplumClient + providers
  src/App.tsx               routes
  src/pages/                one component per page
  src/test/                 test setup and renderWithProviders()
packages/core/              pure shared logic: URLs, identifiers, rules, scores (no I/O)
packages/fhir/              FHIR definitions as code
  src/questionnaires/       one Questionnaire per workflow step, plus checks
packages/bots/              Medplum Bots (src/<bot>.ts + <bot>.test.ts), esbuild bundling
tools/setup/                developer setup scripts (git-signing.mjs)
deploy/                     shared dev and production deployment (to come)
docker-compose.yml          local Medplum stack
docs/                       guides and ADRs
.github/                    CI, PR template, allowed_signers
.vscode/                    shared tasks, settings, recommended extensions
```

The workspaces are internal TypeScript packages: each `package.json` points `exports` at `src/index.ts`, so nothing is built between them. Vite, Vitest and esbuild compile the TypeScript where it is used.

| Workspace       | Purpose                                                                   | Depends on |
| --------------- | ------------------------------------------------------------------------- | ---------- |
| `@coromec/core` | Pure logic: canonical URLs, identifiers, scores, flag rules, date windows | –          |
| `@coromec/fhir` | Questionnaires, ValueSets, CodeSystems, seed data                         | core       |
| `@coromec/bots` | Medplum Bots, bundled to `dist/` for the VM-context runtime               | core       |
| `@coromec/web`  | Participant web app                                                       | core       |

### Commands

Run these from the repo root.

```sh
npm run medplum:up        # start Postgres, Redis, Medplum server (8103) and Medplum app (3000)
npm run medplum:logs      # follow the Medplum server log
npm run medplum:psql      # psql inside the Postgres container (no host port is published)
npm run medplum:down      # stop (data kept); `docker compose down -v` wipes it
npm run dev:web           # participant web app on http://localhost:5173

npm run check             # lint + format check + typecheck + tests (what CI runs, minus build/audit/secrets)
npm test                  # tests in every workspace
npm test -w @coromec/web  # one workspace (also @coromec/core, @coromec/fhir, @coromec/bots)
npm run lint              # ESLint
npm run format            # Prettier, writes changes
npm run typecheck         # tsc in every workspace
npm run build             # web production build + Bot bundles
npm run bots:build        # Bot bundles only
npx medplum …             # Medplum CLI, pinned (see fhir-guide.md)
npm run setup:signing     # commit signing setup (same as the VS Code task)
```

### Quality checks

CI (`.github/workflows/ci.yml`) runs on every PR and push to `main`, and every job must pass:

- **Lint, typecheck, test, build:** `npm ci`, `lint`, `format:check`, `typecheck`, `test`, `build`
- **Dependency audit:** `npm audit --omit=dev --audit-level=high`
- **Secret scan:** gitleaks over the full history

Run `npm run check` before pushing; it covers the first job except the build.

### Configuration

| Where                                 | What                                                                                                                                                                                                     |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/.env` (from `.env.example`) | `MEDPLUM_BASE_URL`, `MEDPLUM_CLIENT_ID`, `MEDPLUM_PROJECT_ID`, `RECAPTCHA_SITE_KEY`. Only `MEDPLUM_*` and `RECAPTCHA_*` reach the browser (`envPrefix` in `vite.config.ts`), so never put a secret there |
| `docker-compose.yml`                  | Local Medplum server settings (`MEDPLUM_*`), local-only passwords                                                                                                                                        |
| `packages/bots/medplum.config.json`   | Per machine and git-ignored: written by `medplum bot create` with your server's Bot ids                                                                                                                  |
| `~/.medplum/` (your home folder)      | Medplum CLI profiles and sign-in tokens; never in the repository                                                                                                                                         |

Shared environments get their settings and secrets from `deploy/` and the vault ([deployment-guide.md](deployment-guide.md)).

### Conventions

- **TypeScript strict** everywhere; `import type` for types (lint enforces it).
- **Formatting:** Prettier (120 columns, single quotes). **Linting:** ESLint with typescript-eslint and React Hooks. `console.log` is a warning; logs must never contain PHI.
- **Files:** lowercase-hyphenated modules (`fhir-urls.ts`), PascalCase React components (`HomePage.tsx`), and tests next to the code as `*.test.ts(x)`.
- **FHIR URLs and identifier systems** come from `@coromec/core`; never write them inline.
- **Rules are pure functions in `@coromec/core`**, versioned and unit-tested at every boundary. Bots and apps only call them.
- **No PHI** in logs, test fixtures, `localStorage`, screenshots or notifications. Tests use made-up data such as `CRM-TEST-0001`.
- **Web tests** use `renderWithProviders()` with `MockClient` from `@medplum/mock`; **Bot tests** call `handler()` with a `MockClient`.

### Common changes

#### Add a workflow Questionnaire

1. Create `packages/fhir/src/questionnaires/<slug>.ts` exporting the `Questionnaire`, with `url: questionnaireUrl('<slug>')` and a `version`. Follow [fhir-guide.md → Authoring Questionnaires](fhir-guide.md#authoring-questionnaires).
2. Add it to the `questionnaires` list in `packages/fhir/src/questionnaires/index.ts`. The shared checks in `questionnaires.test.ts` now cover it.
3. Add tests for anything specific to the step, such as `enableWhen` targets or required items.
4. Until the publish script exists, try it in the local Medplum app by pasting the JSON. Never do that on a shared server.

#### Add a rule or score

1. Write a pure function in `packages/core/src/<topic>.ts`, export it from `index.ts`, and give rules a version constant.
2. Test every boundary in `<topic>.test.ts`, for example temperature thresholds on both sides.
3. Call it from Bots and apps; never re-implement it.

#### Add a Bot

1. `packages/bots/src/<name>.ts` exporting `handler(medplum, event)`, with `<name>.test.ts` using `MockClient`.
2. `npm run bots:build`, then create, deploy and run it locally ([fhir-guide.md → Bots](fhir-guide.md#bots)). `medplum bot create` records the Bot in `packages/bots/medplum.config.json`, which is per machine and git-ignored.

#### Add a page to the web app

1. `apps/web/src/pages/<Name>Page.tsx` and a route in `App.tsx`.
2. Use Mantine and `@medplum/react` components (`Document`, `QuestionnaireForm`, `ResourceTable`, and so on), and `useMedplum()` for data.
3. Add a test with `renderWithProviders()`.

#### Add a setting

Web: add it to `apps/web/.env.example` and `src/vite-env.d.ts` with a `MEDPLUM_` prefix, but only if it is safe for the browser. Server: add it to `docker-compose.yml` and, later, the `deploy/` env examples. Document it in the configuration table above.

#### Add a workspace

1. Create `apps/<name>` or `packages/<name>` with a `package.json` named `@coromec/<name>` and a `tsconfig.json` extending `../../tsconfig.base.json`.
2. Add it to `workspaces` in the root `package.json`.
3. Give it `typecheck` and `test` scripts so that `npm run check` and CI cover it.

#### Upgrade Medplum

In one PR:

1. Read the Medplum release notes between the two versions.
2. Bump every `@medplum/*` package (web, fhir, bots, including `@medplum/cli`), and both images in `docker-compose.yml`, to the same version.
3. Check the `@medplum/react` peer dependencies (Mantine, React) and update them to match.
4. `npm install`, `npm run check`, `npm run build`. Then start the local stack and run the web app and a Bot.
5. Update the version tables in this guide and in `CLAUDE.md`.

## Branches and pull requests

See [CONTRIBUTING.md](CONTRIBUTING.md).
