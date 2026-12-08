# Cutting a KB version

The Knowledge Base is versioned like the UNTP site. Each version is a full copy of the pages that stays online, so readers can use the
pages that match the UNTP version they work with.

Cut a version when UNTP releases a new one (0.7, 1.0). Don't cut one for typo fixes, new screenshots or tool updates: make those changes in
the latest version and in Next.

| Folder | Shown as | Address |
|---|---|---|
| `docs/` | Next (work in progress) | `/docs/next/...` |
| `versioned_docs/version-0.7/` | 0.7, the latest | `/docs/...` |
| `versioned_docs/version-0.6/` | 0.6 (legacy) | `/docs/0.6/...` |

## Before you cut

1. Run every guide in `docs/` from scratch against the release branch of the reference implementation (tests-untp) and the matching
   Identity Resolver release.
2. Fix what breaks, and write down what you tested with and when.

## Cut it

The example is for 1.0.

1. Copy the pages:

   ```bash
   npx docusaurus docs:version 1.0
   ```

2. In `docusaurus.config.js`, in the `docs` options:
   - set `lastVersion` to `'1.0'`;
   - add `'1.0': {label: '1.0', banner: 'none'}` to `versions`. Don't give the latest version a `path`, or its pages move away from `/docs/...`;
   - change `0.7` to `{label: '0.7', banner: 'unmaintained'}`. It moves to `/docs/0.7/...` by itself;
   - change the label of `current` to the next version you're working towards.
3. Run `npm run build`. It stops on broken links.
4. Open a pull request. Merging it puts the new version live on kb.pyx.io.

## Fixing a mistake in a released version

Change it in `versioned_docs/version-<version>/` and in `docs/`, or it comes back with the next version.
