# Contributing to Coromec

## Before you start

- Set up your machine with [development-guide.md](development-guide.md), including **commit signing**: `main` rejects unsigned commits.
- New to the project? Work through [onboarding-guide.md](onboarding-guide.md) first.
- Follow [SECURITY.md](SECURITY.md) at all times. The repository is public and the product handles health data.

## Workflow

1. **Pick an item** from the current iteration on the [project board](https://github.com/users/vikaspachisia/projects/3) that is assigned to your track. Move it to **In progress**.
2. **Understand it.** Re-read the item and, for a form, its step in the registry workflow PDF. Ask open questions as comments on the item before writing code.
3. **Branch** from an up-to-date `main`: `git switch main && git pull && git switch -c <type>/<short-name>`, for example `feat/step-6-symptoms`.
4. **Build it with tests.** Rules and scores need a test at every boundary; pages need a render test; Bots need a `MockClient` test.
5. **Check locally:** `npm run check` (or the VS Code task **Check: lint, format, typecheck, tests**).
6. **Open a PR:** `git push -u origin HEAD`, then `gh pr create`. Fill in the template, including the item's acceptance criteria, and move the item to **In review**.
7. **Review:** a reviewer approves, and every CI check passes. Fix review comments with new commits; don't force-push once a review has started.
8. **Merge** with **Squash and merge** in GitHub. It keeps `main` to one commit per PR, and GitHub signs the squash commit. Then delete the branch and move the item to **Done**.

`main` is protected by a ruleset: changes only through PRs, signed commits only, no force-push, no deletion.

## Conventions

### Branches

`<type>/<short-name>`, lowercase-hyphenated. Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`.

### Commits

[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `<type>: <what changed>`, imperative, at most 72 characters in the first line, for example `feat: add the daily symptoms questionnaire`. Explain _why_ in the body when it isn't obvious. The squash commit on `main` takes the PR title, so write PR titles the same way.

Commits made with an AI coding assistant keep its `Co-Authored-By:` trailer. You are still responsible for reviewing and understanding every line.

### Size and scope

- One board item per PR, or one clear part of an item. Keep PRs reviewable in about 20 minutes.
- Don't mix refactoring or formatting changes with behaviour changes.
- Update the docs in the same PR when commands, configuration or behaviour change.

### Code

See [development-guide.md → Conventions](development-guide.md#conventions) and [fhir-guide.md](fhir-guide.md#coromec-conventions).

## Pull request checklist

- [ ] The item's acceptance criteria are met and listed in the PR
- [ ] Tests cover the change; rules and scores are tested at every boundary
- [ ] `npm run check` passes locally
- [ ] No secrets, real participant data or PHI in code, fixtures, logs or screenshots
- [ ] Published FHIR definitions keep their `linkId`s and codes, or get a new `version`
- [ ] Docs updated (guides, `CLAUDE.md`, version table) where needed
- [ ] Every commit is signed (shows **Verified** on GitHub)

## Reviewing

- Check behaviour against the item and the workflow, not just the code style.
- Look for PHI leaks (logs, errors, notifications), missing access-policy checks and untested boundaries.
- Approve only what you have run, or understood well enough to explain.
