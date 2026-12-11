# Onboarding guide

Welcome to Coromec. This guide covers your first week: what the product is, setting up your machine, learning FHIR and Medplum, and how the team works. Work through it in order. Keep notes of anything unclear, because fixing this guide is part of your onboarding.

## The product in ten minutes

Coromec is a **COVID-19 participant registry**. People join online, receive a de-identified study ID, and report their health during a follow-up period. Coordinators watch for warning signs, and researchers analyse de-identified data.

The requirements come from one document, _Coromec Registry Workflow 22201.pdf_ (ask the lead for a copy). It defines these steps:

| Step | What the participant does                                                                              | When                         |
| ---- | ------------------------------------------------------------------------------------------------------ | ---------------------------- |
| S    | Accepts the privacy terms (HIPAA, GDPR) and gives informed consent                                     | Once                         |
| 1    | Registers and receives a secure de-identifier (study ID)                                               | Once                         |
| 2    | Demographics: age band, gender, race, country, zip code                                                | Once                         |
| 3    | Preventive strategies, supplements or medication taken to prevent COVID-19, smoking, vaping            | Once                         |
| 4    | Chronic conditions and medications from before COVID-19                                                | Once                         |
| 5    | COVID-19 tests (a positive PCR is **flagged**), blood markers, hospitalization, quarantine, treatments | Daily                        |
| 6    | Daily symptoms; four of them are emergency warning signs                                               | Daily                        |
| 7    | Daily vital signs: temperature, SpO₂, blood pressure, heart rate, EKG                                  | Daily                        |
| 8    | Mental health questionnaires: GAD-7 (anxiety) and PHQ-9 (depression)                                   | Daily (cadence under review) |
| 9    | Complications after COVID-19                                                                           | End of follow-up             |
| F    | Repeats the daily steps for 7, 14 or 30 days; "No change from yesterday" is one tap                    | Daily                        |

Each step is a work item on the [project board](https://github.com/users/vikaspachisia/projects/3), titled "Step …", with every field, rule and acceptance criterion. The board's README has the phases and the plan. Read both before you write code.

**What makes it different from a typical web app:** this is health data from research participants. Privacy, consent and safety rules ("seek care now" messages, coordinator alerts) are requirements, not extras. See [SECURITY.md](SECURITY.md).

## Who does what

| Track                          | Owns                                                                   |
| ------------------------------ | ---------------------------------------------------------------------- |
| **Intern A · Platform & data** | Medplum server, FHIR model, Questionnaires as code, Bots, CI           |
| **Intern B · Apps & UI**       | Participant web app screens, coordinator console, later the mobile app |
| **Lead**                       | Product, clinical and compliance decisions, ADRs, reviews              |

The **Track** field on each board item says who owns it. Both interns do the onboarding.

## Day 1: accounts and machine

### Accounts

- [ ] A GitHub account with **two-factor authentication** on, added as a collaborator on `vikaspachisia/coromec` and to the project board
- [ ] A verified email on GitHub that you will use for commits

### Tools

Install these, or ask the lead to run the machine setup:

- [ ] **Git** (on Windows, Git for Windows, which includes Git Bash)
- [ ] **VS Code**
- [ ] **Docker Desktop**, running
- [ ] **mise** (it installs the pinned Node and npm), or Node 26 from https://nodejs.org
- [ ] **GitHub CLI** (`gh`), then `gh auth login`

### Get the code running

```sh
git clone https://github.com/vikaspachisia/coromec.git
cd coromec
mise trust && mise install   # skip if you installed Node yourself
npm install
```

Open the folder in VS Code and accept the **recommended extensions** prompt. Then run these tasks: press `Ctrl+Shift+P` (`Cmd+Shift+P` on macOS), type **Tasks: Run Task**, and pick:

1. **Setup: git commit signing**. Every commit must be signed, or `main` rejects it. Say yes when it asks to grant `gh` permission to add signing keys, and finish the browser sign-in. It must end with "Commit signing is set up". If it reports a problem, see [troubleshooting.md](troubleshooting.md#commit-signing).
2. **Medplum: start**. The first start takes a minute or two.
3. **Check: lint, format, typecheck, tests**. It should pass.

Then follow [development-guide.md → First run of Medplum](development-guide.md#first-run-of-medplum): sign in to the Medplum app, create the Coromec Project and a client app, and fill in `apps/web/.env`. Run **Dev: participant web app** and open http://localhost:5173.

### Your first pull request

The signing task added your public key to `.github/allowed_signers`. Commit it:

```sh
git switch -c chore/add-<your-github-handle>-signing-key
git add .github/allowed_signers
git commit -m "chore: add <your name>'s commit signing key"
git push -u origin HEAD
gh pr create --fill
```

Check that your commit shows **Verified** on GitHub, then ask for a review. This is the whole workflow (branch, signed commit, PR, CI, review, squash merge) on a change that can't break anything.

## Days 2–4: learn FHIR and Medplum

Coromec stores everything as **FHIR** resources in **Medplum**. You don't need to know all of FHIR, just the resources in the table in [architecture.md](architecture.md#mapping-the-workflow-to-fhir).

### Reading

1. [Medplum: FHIR Basics](https://www.medplum.com/docs/fhir-basics): resources, references and search. Start here.
2. [FHIR R4 overview](https://hl7.org/fhir/R4/overview.html) and the [resource list](https://hl7.org/fhir/R4/resourcelist.html): skim them, and come back as needed.
3. [Questionnaire](https://hl7.org/fhir/R4/questionnaire.html) and [QuestionnaireResponse](https://hl7.org/fhir/R4/questionnaireresponse.html): read them properly, because every workflow step is one. Pay attention to `item`, `linkId`, `type`, `answerOption`, `answerValueSet`, `enableWhen` and `required`.
4. [Medplum: Questionnaires & Assessments](https://www.medplum.com/docs/questionnaires)
5. [Medplum: Bots](https://www.medplum.com/docs/bots) and [Bot Basics](https://www.medplum.com/docs/bots/bot-basics)
6. [Medplum: Subscriptions](https://www.medplum.com/docs/subscriptions), which is how Bots are triggered
7. [Medplum: Access Policies](https://www.medplum.com/docs/access/access-policies) and [Open Patient Registration](https://www.medplum.com/docs/user-management/open-patient-registration)
8. [Medplum: Authentication](https://www.medplum.com/docs/auth), [Search](https://www.medplum.com/docs/search) and [React Components](https://www.medplum.com/docs/react)
9. Optional background: [Structured Data Capture (SDC)](https://hl7.org/fhir/uv/sdc/), for extracting data from questionnaire answers

[fhir-guide.md](fhir-guide.md) explains how Coromec uses all of this.

### Exercises (local Medplum only, made-up data)

Do these against your local stack. Write down the commands and requests you used; they go in your notes.

1. **Create a participant.** In the Medplum app (http://localhost:3000), create a `Patient` with no name and one identifier: system `https://coromec.org/fhir/sid/study-id`, value `CRM-TEST-0001`. Open its JSON view.
2. **Search for it** by that identifier, in the app and through the API (see [fhir-guide.md → Calling the API](fhir-guide.md#calling-the-api)).
3. **Build a practice questionnaire.** In the Medplum app, create a small `Questionnaire`: a yes/no question, plus a follow-up question that only shows when the answer is yes (`enableWhen`). Fill it in from the app, then find the `QuestionnaireResponse` and read its JSON. Do not use a real workflow step; those are work items.
4. **Run a Bot.** Following [fhir-guide.md → Bots](fhir-guide.md#bots), deploy `hello-coromec` to your local server and run it with the Patient from exercise 1. Then delete the Bot.
5. **Tour the code.** Read the "Repository layout" section of [development-guide.md](development-guide.md#repository-layout). Then open `packages/core/src/fhir-urls.ts`, `packages/bots/src/hello-coromec.ts` and `apps/web/src/App.tsx`, with their tests, and run the tests in the Vitest view.

## Day 5: wrap up

- [ ] Write `docs/onboarding/<your-github-handle>.md`, one page: what you learned, what was confusing, and open questions. Open it as a PR.
- [ ] Fix anything wrong or missing in this guide, in the same PR or another one.
- [ ] Pick your first item from the current iteration with the lead, and move it to **In progress**.

The board item "Intern onboarding: FHIR, Medplum and the Coromec workflow" is done when both interns have merged their notes.

## How we work

- **The board is the plan.** Work only on items in the current iteration that are assigned to your track. Move an item through **Backlog → Ready → In progress → In review → Done** as you work.
- **Ask early.** If an item is unclear, comment on the item. Open questions about the workflow go to the lead, not into your own guess in code.
- **One item, one small PR.** Follow [CONTRIBUTING.md](CONTRIBUTING.md). CI must pass, every commit is signed, and `main` only changes through PRs.
- **Definition of done:** the acceptance criteria pass, tests cover the rules, the docs are updated, the PR is reviewed and merged, and the item is moved to Done.
- **Iterations last two weeks.** At the review you show what you built, running, and we re-plan.

## Rules that matter most

- No real participant data anywhere except production. Use made-up data such as `CRM-TEST-0001`.
- No PHI (names, emails, answers, health values) in logs, test fixtures, screenshots, `localStorage` or notifications.
- Nothing secret in the repository; it is public.
- Rules and scores live in `packages/core`, written once and tested at every boundary.
- Never edit Questionnaires or Bots by hand on a shared server. They are code and go through PRs.

## Glossary

| Term                                                       | Meaning                                                                                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **FHIR**                                                   | HL7's standard for health data. Data is stored as typed JSON _resources_ linked by _references_. Coromec uses version R4 |
| **Medplum**                                                | The open-source FHIR server and toolkit Coromec is built on (self-hosted)                                                |
| **Project**                                                | A Medplum tenant. All Coromec data lives in the "Coromec" Project                                                        |
| **ClientApplication**                                      | A registered app that may sign users in (OAuth2 client)                                                                  |
| **PKCE**                                                   | The OAuth2 sign-in flow used by browser and mobile apps                                                                  |
| **AccessPolicy**                                           | Medplum's rules for which resources a user can read or write                                                             |
| **Bot**                                                    | A TypeScript function that Medplum runs on the server                                                                    |
| **Subscription**                                           | A rule that triggers a Bot when matching resources change                                                                |
| **Questionnaire / QuestionnaireResponse**                  | A form definition, and one person's answers to it                                                                        |
| **Observation, Condition, MedicationStatement, Encounter** | Measurements and findings; diagnoses; medicines taken; hospital stays                                                    |
| **Consent**                                                | A record of what the participant agreed to, and which version                                                            |
| **ResearchStudy / ResearchSubject**                        | The registry, and one participant's enrolment in it                                                                      |
| **CarePlan / Task**                                        | The follow-up schedule, and one due check-in                                                                             |
| **Flag**                                                   | An alert attached to a participant, such as a positive PCR test                                                          |
| **LOINC, SNOMED CT, RxNorm**                               | Code systems for tests and questions, clinical findings, and medicines                                                   |
| **PHI**                                                    | Protected health information: any health data that can identify a person                                                 |
| **De-identified**                                          | Data with direct identifiers removed (Coromec uses a random study ID, an age band and zip-3)                             |
| **IRB / ethics approval**                                  | The committee approval a research study needs before collecting real data                                                |
| **GAD-7, PHQ-9**                                           | Standard 7- and 9-item questionnaires for anxiety and depression                                                         |
| **ADR**                                                    | Architecture decision record, in `docs/adr/`                                                                             |

## Getting help

- **Stuck on setup?** Read [troubleshooting.md](troubleshooting.md), then ask your fellow intern, then the lead. Add whatever fixed it to troubleshooting.md.
- **Questions about the code or a design:** comment on the board item or the PR.
- **Security worries** (a leaked secret, real data where it shouldn't be): tell the lead at once; see [SECURITY.md](SECURITY.md).
