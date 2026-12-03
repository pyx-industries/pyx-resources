# Releasing the Knowledge Base

kb.pyx.io is rebuilt from `main` on every merge, so every merge is live. A **KB release** is a named point in that history: a
git tag and a GitHub Release that say what changed and which upstream versions the KB matches at that point.

## When to cut a release

- After the KB is updated for a new upstream version (UNTP, the tests-untp reference implementation, or the Identity Resolver).
- After a batch of guide fixes, so readers and agents can cite "the KB as of" a date.
- Not for typo fixes.

## Names

`kb-YYYY.MM`, for example `kb-2026.12`. A second release in the same month adds a number: `kb-2026.12.1`.

## Steps

1. Make sure everything for the release is merged into `main` and kb.pyx.io shows it.
2. Move the entries under **Unreleased** in `CHANGELOG.md` to a new heading `kb-YYYY.MM (date)`, fill in **Matches**, and merge
   that change through a normal PR.
3. Tag the merge commit and create the GitHub Release, using the changelog section as the notes:

   ```bash
   git switch main && git pull
   git tag -a kb-2026.12 -m "Knowledge Base kb-2026.12"
   git push origin kb-2026.12
   gh release create kb-2026.12 --title "kb-2026.12" --notes-file notes.md
   ```

## What goes in each release

- **Matches:** the UNTP, tests-untp and Identity Resolver versions the tested guides were last run against. These should agree
  with the pages' `untp_version` and `tested_with` front matter.
- **Changed:** one line per page added, rewritten or retired, with its PR number.
- **Known gaps:** anything readers should know is out of date.
