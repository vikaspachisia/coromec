# Roadmap

The detailed plan, every work item and its status live on the [project board](https://github.com/users/vikaspachisia/projects/3). This page is the summary for readers of the repository. Update it at each iteration review.

## Current status: 0.1.0, foundations (Iteration 1, from 2026-12-10)

**Done:**

- Product plan and requirements on the board, one item per workflow step (S, 1–9, F)
- Monorepo scaffold on Medplum 5.2.19: participant web app shell, `core`, `fhir` and `bots` packages, local Medplum stack
- CI: lint, format, typecheck, tests, build, dependency audit, secret scan
- `main` protected: PRs only, signed commits, no force-push. Commit-signing setup as a VS Code task
- Guides: onboarding, development, FHIR and Medplum, architecture, deployment, security, troubleshooting, contributing

**In progress:**

- Intern onboarding
- ADRs: participant client strategy; self-hosted infrastructure target
- MVP scope decisions on the open workflow questions; ethics/IRB application

## Phases

| Phase                           | Goal                                                                                 | Target              |
| ------------------------------- | ------------------------------------------------------------------------------------ | ------------------- |
| 1 · Foundations                 | Decisions, repo, onboarding                                                          | Dec 2026            |
| 2 · Medplum platform            | A dev server everyone builds against; Project, access policies, email, backups       | Dec 2026 – Jan 2027 |
| 3 · Study model & forms         | ResearchStudy, Consent, terminology map, Questionnaire publish pipeline              | Jan 2027            |
| 4 · Enrollment & baseline (S–4) | A participant can sign up and finish the baseline on the web                         | Jan – Feb 2027      |
| 5 · Daily follow-up (5–9, F)    | The daily check-in loop, with "No change from yesterday"                             | Feb – Mar 2027      |
| 6 · Safety, scoring & staff     | PCR and red-flag alerts, GAD-7/PHQ-9 safety, coordinator console, reports, reminders | Mar – Apr 2027      |
| 7 · Mobile apps                 | Expo app for iOS and Android, push notifications                                     | Apr – May 2027      |
| 8 · Compliance & launch         | Risk analysis, pen test, ethics approval, pilot, go-live                             | Apr – Jun 2027      |
| 9 · Later                       | macOS, wearable vitals, offline check-ins                                            | After launch        |

**MVP:** phases 1–6 on the web. **Launch:** also needs phase 8. Real participant data is allowed only after ethics approval and the go-live checklist.
