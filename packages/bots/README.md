# @coromec/bots

Medplum Bots: TypeScript functions the Medplum server runs when a Subscription fires or on a schedule
(follow-up schedule, safety alerts, scoring, reminders).

- One Bot per file in `src/`, each exporting `handler(medplum, event)`, with a `*.test.ts` next to it using
  `MockClient` from `@medplum/mock`.
- Shared rules (scores, thresholds, date windows) live in `@coromec/core` as pure functions; a Bot only wires them to
  FHIR resources.
- `npm run build -w @coromec/bots` bundles each Bot into `dist/` (CommonJS, for the self-hosted VM-context runtime).
- `medplum.config.json` is per machine and git-ignored: `npx medplum bot create` writes each Bot's server-specific id
  there, and `npx medplum bot deploy <name>` reads it.
- The Project needs the `bots` feature, and each Bot needs a ProjectMembership: create Bots with `npx medplum bot create`
  or in the Medplum app, not with a plain FHIR create. Step by step: [docs/fhir-guide.md → Bots](../../docs/fhir-guide.md#bots).
- Never log or return PHI. Use the study ID or resource IDs.

`hello-coromec` is a smoke test for the pipeline. Delete it once a real Bot is deployed.
