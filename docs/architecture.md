# Architecture

Coromec is a thin product layer on top of a self-hosted [Medplum](https://www.medplum.com) server. Medplum provides the FHIR R4 data store and API, authentication (OAuth2/PKCE), access control, Subscriptions, Bots and audit logging. Coromec adds the study's FHIR definitions, its server-side rules (as Bots) and its apps.

```
 Participant web app (apps/web) ──┐
 Mobile app (apps/mobile, later) ─┼── FHIR API (OAuth2 PKCE) ──> Medplum server ──> PostgreSQL, Redis, binary storage
 Coordinator console (later) ─────┘                                  │
                                                                     ├── Subscriptions ──> Bots (packages/bots)
 Questionnaires, ValueSets (packages/fhir) ── publish script ───────>│
```

## Mapping the workflow to FHIR

| Workflow                               | FHIR                                                                                                                                                      |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S · Privacy terms and informed consent | `Consent` per accepted policy version; policies as `DocumentReference`                                                                                    |
| 1 · Register, secure de-identifier     | `Patient` with a study-ID `identifier` (`STUDY_ID_SYSTEM`) and no real name in research-visible data; `ResearchSubject` in the registry's `ResearchStudy` |
| 2–9 · Forms                            | One `Questionnaire` per step; answers as `QuestionnaireResponse`, extracted into `Observation`, `Condition`, `MedicationStatement` and `Encounter`        |
| F · Repeat daily for 7/14/30 days      | `CarePlan` with daily `Task`s, created and closed by a Bot                                                                                                |
| PCR flag, red flags, PHQ-9 item 9      | `Flag` on the Patient and a staff `Task`, created by a Bot                                                                                                |
| Cohorts (for example PCR-positive)     | `Group`                                                                                                                                                   |

The full field-level mapping goes in `docs/data-dictionary.md` (see the terminology-mapping work item).

## Where logic lives

- **`@coromec/core`**: pure functions with no I/O (scoring, thresholds, schedule windows, identifiers). This is the only place a rule is written, so the web app, mobile app and Bots all give the same answer.
- **Bots**: wire the core rules to FHIR events. A Subscription on `QuestionnaireResponse` creation triggers the extraction, safety-flag and schedule Bots. Cron Bots send reminders. Bots run inside the self-hosted Medplum server (`MEDPLUM_VM_CONTEXT_BOTS_ENABLED`).
- **Apps**: present forms and results. The client may show an immediate safety message (for example a red-flag symptom), but the Bot creates the authoritative alert from stored data.

## Access control

Medplum `AccessPolicy` resources, configured in the "Medplum Project setup" item:

- **Participant:** only resources in their own Patient compartment.
- **Coordinator:** participants, flags and tasks; contact details only where needed.
- **Researcher:** read-only and de-identified (study ID, no contact details).
- **Admin.**

## Environments

| Environment  | How it runs                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------ |
| Local        | `docker-compose.yml` on a developer machine: Medplum 5.2.19 on `localhost`, local-only passwords |
| Dev (shared) | `deploy/`, per the infrastructure ADR: TLS, secrets from the vault                               |
| Production   | `deploy/`, hardened, with backups and monitoring before any real participant data                |

Decisions not yet made are tracked as ADRs in [`docs/adr`](adr/README.md): the participant client strategy and the infrastructure target.
