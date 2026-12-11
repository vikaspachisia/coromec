# Contributing

1. Pick an item assigned to you in the current iteration of the [project board](https://github.com/users/vikaspachisia/projects/3) and move it to **In progress**.
2. Re-read the item and, for a form, its step in the registry workflow PDF. Ask open questions as comments on the item before writing code.
3. Branch from `main` (`feat/<short-name>`), and set up your machine as described in [development-guide.md](development-guide.md). Run the VS Code task **Setup: git commit signing** first: every commit must be signed.
4. Write the code and its tests together. Rules and scores need a test at every boundary.
5. Run `npm run check` locally, then open a PR. Fill in the template, including the item's acceptance criteria, and move the item to **In review**.
6. A reviewer approves, CI passes, and the PR is squash-merged. Move the item to **Done**.

Keep PRs small: one item, or one clear part of an item. Update the docs in the same PR when commands, configuration or behaviour change. Follow [SECURITY.md](SECURITY.md) at all times.
