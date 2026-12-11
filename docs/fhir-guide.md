# FHIR and Medplum guide

Coromec has no API of its own. The apps and Bots talk to **Medplum's FHIR R4 API**. This guide covers the conventions Coromec adds on top: URLs, identifiers, which resources are used, how to author Questionnaires and Bots, and how to call the API. For FHIR itself, see the reading list in [onboarding-guide.md](onboarding-guide.md#days-24-learn-fhir-and-medplum).

## Endpoints

|                        | Local (`docker-compose.yml`)                | Shared dev / production                        |
| ---------------------- | ------------------------------------------- | ---------------------------------------------- |
| Medplum API (base URL) | `http://localhost:8103/`                    | per [deployment-guide.md](deployment-guide.md) |
| FHIR R4                | `http://localhost:8103/fhir/R4/`            | `<base>/fhir/R4/`                              |
| OAuth2 / auth          | `http://localhost:8103/oauth2/…`, `/auth/…` | `<base>/oauth2/…`                              |
| Medplum app (admin UI) | `http://localhost:3000/`                    | per deployment                                 |
| Health check           | `http://localhost:8103/healthcheck`         | `<base>/healthcheck`                           |

Requests and responses are FHIR JSON (`application/fhir+json`). Errors come back as an `OperationOutcome` (see [Errors](#errors)).

## Coromec conventions

### Canonical URLs and identifier systems

Everything Coromec defines lives under `https://coromec.org/fhir`. Never type these URLs by hand: import them from `@coromec/core`.

| Constant / helper        | Value                                           | Used for                                                                                  |
| ------------------------ | ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `CANONICAL_BASE`         | `https://coromec.org/fhir`                      | Base for Questionnaires, ValueSets, CodeSystems, extensions                               |
| `STUDY_ID_SYSTEM`        | `https://coromec.org/fhir/sid/study-id`         | `Patient.identifier` holding the participant's study ID (workflow step 1)                 |
| `questionnaireUrl(slug)` | `https://coromec.org/fhir/Questionnaire/<slug>` | A workflow step's Questionnaire, for example `questionnaireUrl('coromec-daily-symptoms')` |

New systems (CodeSystems, ValueSets, extensions) are added to `packages/core/src/fhir-urls.ts` with a test, in the same pattern.

### The study ID

- Random, for example `CRM-7K3Q-92XD`, and never derived from name, email or date of birth.
- It is the key for all research data. The research-visible `Patient` carries no real name.
- Login details (email) belong to the Medplum `User` and stay out of research data.

### Resources Coromec uses

| Resource                           | Purpose                                                                               | Written by                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `Patient`                          | The participant: study ID, gender, country, postal code, age-band and race extensions | Registration (step 1), demographics extraction (step 2) |
| `Consent`                          | Each accepted policy version and the opt-ins (step S)                                 | Participant app                                         |
| `DocumentReference`                | Versioned privacy terms and consent documents                                         | Admin, published as code                                |
| `ResearchStudy`, `ResearchSubject` | The registry, and each participant's enrolment and status                             | Seed script; registration Bot                           |
| `Group`                            | Cohorts, such as PCR-positive                                                         | Safety Bot                                              |
| `Questionnaire`                    | One per workflow step (S, 2–9)                                                        | `packages/fhir`, published                              |
| `QuestionnaireResponse`            | A participant's answers, one per step per day                                         | Participant app                                         |
| `Observation`                      | Vitals, symptoms, test results, smoking, GAD-7 and PHQ-9 totals                       | Extraction and scoring Bots                             |
| `Condition`                        | Chronic conditions (step 4) and complications (step 9)                                | Extraction Bot                                          |
| `MedicationStatement`              | Medicines and supplements (steps 3, 4, 5)                                             | Extraction Bot                                          |
| `Encounter`                        | Hospitalization (step 5)                                                              | Extraction Bot                                          |
| `CarePlan`, `Task`                 | The follow-up schedule and each daily check-in (step F); staff alerts                 | Schedule and safety Bots                                |
| `Flag`                             | PCR-positive and other alerts on a participant                                        | Safety Bot                                              |
| `Communication`                    | A record of each reminder sent                                                        | Reminder Bot                                            |

The field-level mapping, with LOINC, SNOMED and RxNorm codes, goes in `docs/data-dictionary.md` (see the terminology-mapping item).

## Authoring Questionnaires

Each workflow step is one `Questionnaire`, written as TypeScript in `packages/fhir/src/questionnaires/<slug>.ts` and added to the `questionnaires` list in `index.ts`. Tests in that folder check every Questionnaire in the list.

- **Identity:** `url: questionnaireUrl('<slug>')`, a `version` (start at `1.0.0`), `name` (PascalCase, for example `CoromecDailySymptoms`), a human `title`, and `status` (`draft`, then `active` once released).
- **`linkId`s** are lowercase-hyphenated (`pcr-positive`, `symptom-cough`) and **never change meaning once released**. A real change means a new `version`, so old responses stay interpretable.
- **Answers are coded:** `answerOption.valueCoding` or `answerValueSet`, using LOINC, SNOMED or a Coromec CodeSystem. Free text only where the workflow says "Other".
- **Conditional questions** use `enableWhen` (for example, "If yes: which?"). Mark required questions with `required: true`.
- **Standard instruments** (GAD-7, PHQ-9) use the published LOINC items and answer codes, with the wording unchanged.
- **Daily steps** (5–8) must work with "No change from yesterday": the app copies the previous response, so avoid questions whose answer can't carry over.
- Never create or edit Questionnaires by hand on a shared server: change the code, review it, and publish with the script.

## Authentication

- **Apps** sign users in with OAuth2 authorization code + PKCE, through a `ClientApplication` in the Coromec Project. The web app reads its id from `MEDPLUM_CLIENT_ID`. The Medplum React components (`SignInForm`, `RegisterForm`) and `MedplumClient` handle the flow and the tokens. Don't store tokens yourself.
- **Scripts and the CLI** use a `ClientApplication` with a client secret (client credentials). The secret stays in your local CLI profile or the vault, never in the repository.
- **Bots** run with their own `ProjectMembership`, which is created for you when the Bot is created in the Medplum app or with `medplum bot create`.

## Access policies

Configured in the "Medplum Project setup" item; summarised in [architecture.md](architecture.md#access-control).

- **Participant:** their own compartment only (`Patient/<own id>` and the resources that reference it).
- **Coordinator:** participants, flags and staff tasks.
- **Researcher:** read-only and de-identified.
- **Admin.**

Every policy has a test that shows what it **cannot** read.

## Calling the API

### In code

```ts
import { STUDY_ID_SYSTEM } from '@coromec/core';

// In React: const medplum = useMedplum();  In a Bot: the `medplum` argument.
const patient = await medplum.searchOne('Patient', { identifier: `${STUDY_ID_SYSTEM}|CRM-TEST-0001` });
const responses = await medplum.searchResources('QuestionnaireResponse', {
  subject: `Patient/${patient?.id}`,
  _sort: '-authored',
});
```

In tests, use `MockClient` from `@medplum/mock` instead of a server.

### From the command line

The Medplum CLI is a dev dependency of `@coromec/bots` (pinned to 5.2.19). Run it from the repo root with `npx medplum …`.

1. In the Medplum app (Coromec Project > **Clients** > New), create a `ClientApplication` for yourself, for example `cli-<your-name>`. Give its project membership **admin**, so it can create Bots. Note its id and secret.
2. Save a local profile. It is stored in your home folder, not in the repository:
   ```sh
   npx medplum profile set local --base-url http://localhost:8103/ \
     --auth-type client-credentials --client-id <id> --client-secret <secret>
   ```
3. Call the API:
   ```sh
   npx medplum get 'Patient?identifier=https://coromec.org/fhir/sid/study-id|CRM-TEST-0001' -p local
   npx medplum whoami -p local
   ```

See the [Medplum CLI docs](https://www.medplum.com/docs/cli) for every command.

## Bots

A Bot is a file in `packages/bots/src/` that exports `handler(medplum, event)`, with a test next to it. See [packages/bots/README.md](../packages/bots/README.md) for the rules.

### Run a Bot on your local server

1. **Enable Bots for the Project, once.** In the Medplum app, a super admin adds `bots` to the Coromec Project's `features`. Without it, every call fails with "Bots not enabled".
2. **Build:** `npm run bots:build` writes `packages/bots/dist/<name>.js`.
3. **Create the Bot**, from `packages/bots`:
   ```sh
   npx medplum bot create hello-coromec <project-id> src/hello-coromec.ts dist/hello-coromec.js \
     --runtime-version vmcontext -p local
   ```
   This also creates the Bot's `ProjectMembership`; a plain `POST /Bot` does not, and such a Bot can't run. The command adds the Bot, with its server-specific id, to `packages/bots/medplum.config.json`. That file is per machine and git-ignored. Run `bot create` once per Bot and server; if you run it again, remove the older entry from that file.
4. **Deploy changes.** From `packages/bots`: `npm run build`, then `npx medplum bot deploy hello-coromec -p local`.
5. **Execute it.** The Bot id is in `packages/bots/medplum.config.json`:
   ```sh
   npx medplum post 'Bot/<bot-id>/$execute' \
     '{"resourceType":"Patient","identifier":[{"system":"https://coromec.org/fhir/sid/study-id","value":"CRM-TEST-0001"}]}' -p local
   ```
   Expected: `{"ok":true,"resourceType":"Patient","hasStudyId":true}`.

In the product, Bots run from **Subscriptions** rather than manually: for example, a Subscription with criteria `QuestionnaireResponse` and a `rest-hook` channel pointing at `Bot/<id>`. Subscriptions are created as code with the Bot items.

## Errors

Medplum returns an `OperationOutcome` with an HTTP status. In code, `normalizeErrorString(err)` from `@medplum/core` turns it into a message.

| Status | Usually means                                                             |
| ------ | ------------------------------------------------------------------------- |
| 400    | Invalid resource: read `issue[].details.text` and `issue[].expression`    |
| 401    | Not signed in, or the token expired                                       |
| 403    | The AccessPolicy does not allow it (expected for cross-participant reads) |
| 404    | The resource doesn't exist, or you're not allowed to know it exists       |
| 412    | Version conflict on an update (`If-Match`): re-read and retry             |
| 422    | Business rule failed, such as a validation or a Bot error                 |

Never put PHI into error messages or logs; use resource ids.
