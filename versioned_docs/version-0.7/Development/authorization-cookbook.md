---
sidebar_position: 4
---

# Authorization cookbook

> **This page is a work-in-progress stub.** The outline below shows what's coming. If you need the finished version sooner, [open an issue](https://github.com/pyx-industries/pyx-resources/issues).

Every community-dashboard route that touches a resource should go through one of the helpers in `apps/api/src/auth/space-access.ts`. This page is the lookup table: given what you're trying to do, which helper applies.

## Quick reference

| Situation | Helper |
|---|---|
| "Can this user see a private space at all?" | `canViewPrivateSpace(space, viewer)` |
| "Can this user manage content in this space?" (sources, posts, pins) | `ensureContentManager(space, viewer)` |
| "Can this user change governance in this space?" (visibility, roster, invites) | `ensureChair(space, viewer)` |
| "Can this user tag an item into this space?" | `mayTagSpace(viewer, space)` |
| "What role does this viewer have in this space?" (chair / architect / null) | `viewerSpaceRole(userId, spaceId)` |
| "Is this viewer established enough to create an initiative?" | `isEstablishedUser(userId)` |

## To be written

- When to use `requireRole` vs `ensureChair` / `ensureContentManager`
- The implicit admin-is-chair / moderator-is-architect rule — how it's handled inside each helper (so you don't double-check)
- Public (anonymous) routes — how `canViewPrivateSpace` keeps them safe
- Common mistakes: the three missed-check patterns we've seen in review
- Writing new helpers — when to extract vs. inline

See also: [User and initiative contexts](./user-and-initiative-contexts.md).
