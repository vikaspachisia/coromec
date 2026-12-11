# Troubleshooting

Problems we have actually hit, and their fixes. When you solve a new one, add it here in the same PR.

## Machine setup

**`npm install` warns "install scripts blocked" for `ssh2` and `cpu-features`.**
Expected. npm 12 only runs install scripts for packages in `allowScripts` (root `package.json`). These two come from `@medplum/bot-layer`, which we only use to list the modules the Bot runtime provides. Nothing to do.

**`npm install` is very slow.**
The Medplum packages bring in a large dependency tree. On Windows, the first install can take ten minutes or more, especially if antivirus scans `node_modules`. Later installs are faster.

**A command uses the wrong Node version.**
Run `mise install` in the repository, then open a new terminal. `node -v` should match `.nvmrc`.

## Commit signing

**The setup task ends with "Could not confirm the key is on your GitHub account".**
`gh` doesn't have permission to manage signing keys. Run `gh auth refresh -h github.com -s admin:ssh_signing_key`, finish the browser sign-in, and re-run **Setup: git commit signing**. Or add the printed key at https://github.com/settings/ssh/new with **Key type: Signing Key**.

**My commits show "Unverified" on GitHub, or a PR is "blocked" by required signatures.**
Ask GitHub why: `gh api repos/vikaspachisia/coromec/commits/<sha> --jq .commit.verification`.

- `unknown_key`: the key isn't on your GitHub account as a _Signing Key_. An _Authentication Key_ doesn't count. Add it as above.
- `unsigned`: the commit was made before signing was set up. Re-sign the branch: `git rebase --force-rebase -S main`, then `git push --force-with-lease`.
- `bad_email` / `unverified_email`: your commit email (`git config user.email`) isn't a verified email on GitHub.

**`git commit` asks for a passphrase every time, or VS Code's commit button fails.**
Your key has a passphrase but isn't loaded into ssh-agent. On Windows, start the agent once as administrator (`Get-Service ssh-agent | Set-Service -StartupType Automatic -PassThru | Start-Service`), then re-run the setup task; it offers to add the key. Elsewhere, `ssh-add ~/.ssh/coromec_signing_ed25519`.

**I can't find the setup task in `Ctrl+Shift+P`.**
Tasks are one level down: `Ctrl+Shift+P` → **Tasks: Run Task** → pick the task. They come from `.vscode/tasks.json`, so make sure VS Code has the repository root open and your branch is up to date with `main`.

## Local Medplum stack

**`docker compose up` fails with "failed to connect to the docker API … dockerDesktopLinuxEngine".**
Docker Desktop isn't running. Start it, wait for "Engine running", and try again.

**"Bind for 127.0.0.1:8103 failed: port is already allocated" (or 3000).**
Another process or container uses the port. Find it with `docker ps`, or with `netstat -ano | findstr :8103` on Windows, and stop it. Postgres and Redis publish no host ports, so they don't clash with other projects' databases.

**`coromec-medplum-server` stays "starting" or "unhealthy".**
The first start creates the database and takes a minute or two. Watch `npm run medplum:logs`. If it keeps restarting, `docker compose down` and start again. As a last resort, `docker compose down -v` wipes local data and starts fresh.

**The web app shows network or CORS errors calling `localhost:8103`.**
The server only allows the origins `http://localhost:5173` and `http://localhost:3000` (`MEDPLUM_ALLOWED_ORIGINS`). Open the app at exactly `http://localhost:5173`; `127.0.0.1` is a different origin. Check `MEDPLUM_BASE_URL` in `apps/web/.env`.

**The "Join" page says "Registration is not configured".**
`MEDPLUM_PROJECT_ID` is empty in `apps/web/.env`. Registration also needs open patient registration on the Project (the "Medplum Project setup" item).

## Bots

**"Bots not enabled".**
The Project lacks the `bots` feature. A super admin adds `bots` to the Project's `features` ([fhir-guide.md → Bots](fhir-guide.md#bots)).

**"Bot does not have a ProjectMembership in this project".**
The Bot was created with a plain `POST /Bot`. Delete it, and create it with `npx medplum bot create …` or in the Medplum app.

**`medplum bot deploy` fails with "1 bot(s) had failures" and an empty `[]` id.**
`packages/bots/medplum.config.json` has an entry for that Bot without an id, or a stale one; `bot deploy` tries every entry with the name. Remove the bad entries, and run `bot create` again if the Bot doesn't exist on your server.

**A Bot runs but throws `exports is not defined`, or the handler isn't found.**
It wasn't built by `packages/bots/esbuild-script.mjs` (CommonJS plus the VM-context footer). Run `npm run bots:build` and deploy the file from `dist/`.

## Tests and builds

**Vitest fails in the web app with "window.matchMedia is not a function" or "ResizeObserver is not defined".**
Mantine needs browser APIs that jsdom lacks. `apps/web/src/test/setup.ts` provides them, so make sure the test runs through the workspace's Vitest config (`npm test -w @coromec/web`).

**TypeScript says `test` does not exist in `vite.config.ts`.**
Vitest and the web app resolved different copies of Vite. Keep `vite` in `apps/web/package.json` at the version Vitest uses (`npm ls vite` must show a single version), then `npm install`.

**The web build warns that a chunk is larger than 500 kB.**
Expected: Mantine and `@medplum/react` are large. Code-splitting is a later optimization; the warning doesn't fail the build.
