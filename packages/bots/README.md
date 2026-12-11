# @coromec/bots

Medplum Bots: TypeScript functions the Medplum server runs when a Subscription fires or on a schedule
(follow-up schedule, safety alerts, scoring, reminders).

- One Bot per file in `src/`, each exporting `handler(medplum, event)`, with a `*.test.ts` next to it using
  `MockClient` from `@medplum/mock`.
- Shared rules (scores, thresholds, date windows) live in `@coromec/core` as pure functions; a Bot only wires them to
  FHIR resources.
- `npm run build -w @coromec/bots` bundles each Bot into `dist/` (CommonJS, for the self-hosted VM-context runtime).
- `medplum.config.json` lists the Bots for `npx medplum bot deploy <name>`. Deployment to the dev server is set up
  with the "Stand up the self-hosted Medplum dev server" item.
- The Project needs the `bots` feature, and each Bot needs a ProjectMembership: create Bots from the Medplum app or
  `npx medplum bot create`, not with a plain FHIR create (see `docs/development-guide.md`).
- Never log or return PHI. Use the study ID or resource IDs.

`hello-coromec` is a smoke test for the pipeline. Delete it once a real Bot is deployed.
