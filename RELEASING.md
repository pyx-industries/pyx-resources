# Cutting a KB version

A KB version is a permanent copy of the documentation, not a changelog. Cut one
only when UNTP releases a new version. Do not cut one for small changes, typo
fixes or new screenshots: those go live in the latest version.

## Before you cut

1. Run every guide in Next (`docs/`) from scratch against the release branch of
   the reference implementation (tests-untp) and the matching Identity Resolver
   release.
2. Fix anything that breaks. Update the guide text, then set each tested page's
   `tested_with` and `last_verified` front matter to what you actually ran.
3. Record what was tested in the cut commit message or the pull request.

## Cut the version

Use the UNTP version number, for example 0.8:

```bash
npx docusaurus docs:version 0.8
```

This copies `docs/` to `versioned_docs/version-0.8/`, adds a sidebar copy and
puts `0.8` first in `versions.json`.

## Update the version list

In `docusaurus.config.js`, under `presets` -> `docs`:

- set `lastVersion` to the new version;
- add a `versions` entry with its label, `path` (the version number) and a
  `banner` (`none` while it is current, `unmaintained` once it is legacy);
- change the previous latest version to `banner: 'unmaintained'` if it is now
  legacy.

The new version is served at `/docs/...`. Previous versions keep their own
`/docs/<version>/...` addresses. `docs/` is always Next, served at `/docs/next/`.

## Build and check links

```bash
npm run build
node /job/check-links.mjs
```

The build must pass with no broken links and the link check must report no
problems before you merge.

## Fixing a mistake in a released version

Edit both copies, so the fix is in the released version and in Next:

- `versioned_docs/version-X/...` for the released version;
- `docs/...` for Next.

Then rebuild and rerun the link check.

There is no CHANGELOG.md. The version dropdown and the page labels are the
record of what each version covers.
