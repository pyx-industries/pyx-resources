---
sidebar_position: 3
---

# User and initiative contexts

Every feature in the community dashboard operates in at least one of two contexts: **user-scoped** (the acting user is the subject) or **initiative-scoped** (a space is the subject). Most mature features support both. This page is the design principle that governs how to add new ones.

## The principle

**User-first, initiative-optional.**

A Trust Architect exists in Pyx before any community does. They can sign in, issue credentials, hold a DID, and publish content entirely as themselves. When they join an initiative, some of that work can additionally happen in the initiative's context — but the user, not the initiative, remains the primary subject.

Design features in this order:

1. Design the user-scoped version first. Make it fully useful on its own.
2. Ask: does this feature *also* make sense inside an initiative? If yes, add initiative-scope as an extension — never as a replacement.
3. Only build an initiative-only feature if the feature is intrinsically about the community itself (a feed source, the member roster, a scheme the initiative owns).

The reasons this invariant matters:

- Pyx is **horizontal infrastructure**, not a sector CAP. A user who belongs to zero initiatives must still get value.
- Users **belong to multiple initiatives** routinely. A feature that treats the initiative as the only container breaks the moment a user operates across two.
- Users **leave initiatives**. Their work shouldn't leave with the initiative.

## The three shapes

| Shape | Primary subject | Example today | Prisma pattern |
|---|---|---|---|
| **User-only** | The acting user | DFR issuing (`IssuedDfr`) | FK to `UserProfile` / `UserDid` only |
| **Initiative-only** | A space (created by a user) | Feed sources (`SpaceSource`), roster (`SpaceArchitect`) | FK to `Space` only |
| **Hybrid** | A user, optionally scoped to a space | Future: credential issuing, events, publications | FK to user **plus** nullable `spaceId` |

The roadmap is moving several user-only features into hybrid — credential issuing is the first worked example (see [Issuing credentials](./issuing-credentials-pattern.md)).

## Creation is a user-scoped action

Spaces aren't ambient — a user creates them. `POST /api/spaces` is a user-scoped mutation where the acting user is both the creator and (by convention) the first chair. The space exists *because* the user did something. This matters for two reasons:

- **Attribution**: `Space.curatorId` points to the creator. Even when ownership becomes shared (via `SpaceArchitect` rows), the chain of custody back to the founding user is preserved.
- **Gating**: creating a **topic** is open to any signed-in user; creating an **initiative** requires `isEstablishedUser(userId)` — the user has engaged with at least one other space (as architect or follower of a non-default space). The gate is in `apps/api/src/auth/space-access.ts`. Don't bypass it from new creation flows.

When you add features that let a user "start" something community-shaped (a scheme, a workstream, a sub-initiative under an initiative), apply the same pattern: user creates, user becomes the first governing role, system records the attribution.

## The authorization rule that falls out

Every feature's authz check decomposes to the same three questions:

```
can(user, action, resource) =
    (user is the owner of the resource) AND
    (if the resource has a spaceId: user can view that space) AND
    (if the action is a mutation: user has the right role in that space)
```

Translated to helpers already in the codebase (`apps/api/src/auth/space-access.ts`):

- **User-only features**: owner check only. (`resource.userId === viewer.id`)
- **Initiative-scoped mutations**: `ensureContentManager(space, viewer)` for content, `ensureChair(space, viewer)` for governance.
- **Visibility**: `canViewPrivateSpace(space, viewer)` before you return anything about a private space.
- **Hybrid features**: owner check AND — if `spaceId` is set — the same visibility + role checks as initiative-scoped.

Platform admins and moderators get implicit chair/architect status in every space; those checks are already inside the helpers, so you don't need to special-case them.

## Worked example: adding space scoping to credential issuing

Credentials are user-only today. Adding initiative-scope follows the hybrid pattern:

1. **Schema**: on `IssuedCredential` (once the polymorphic refactor lands — M10 in the roadmap), add `spaceId String? @map("space_id")` and a relation to `Space`. Null means personal; set means initiative-scoped.
2. **Issuance route**: accept an optional `spaceId` in the POST body. If set, require `mayTagSpace(viewer, space)` — you can't issue a credential under an initiative you can't act in.
3. **Visibility**: when listing or returning a credential, if `spaceId` is set, call `canViewPrivateSpace(space, viewer)` before including it. Personal credentials fall through to the owner check only.
4. **Revocation/edit**: owner-only when `spaceId` is null; owner **or** chair/architect of the space when set.

Notice the pattern: the user remains the owner. The space is a *scope*, not an owner. This matters if a user leaves — their credentials don't transfer to the chair, they just lose the space tag.

## Common mistakes

- **Making a hybrid feature initiative-only** because "it's only useful in an initiative." It's never only useful in an initiative — a user needs to try it on themselves first.
- **Storing `spaceId` as non-nullable** on a hybrid table. Null is the user-only case; it must be legal.
- **Skipping the owner check for space-scoped resources** on the assumption that space role implies permission. Space role implies permission *inside* the space; the resource still has an owner.
- **Treating platform admin as a special case** inside each handler. The helpers already apply the implicit grant — don't re-check.

## Further reading

- [`CLAUDE.md`](https://github.com/pyx-industries/pyx-community-ta-dash/blob/main/CLAUDE.md) in the ta-dash repo — the depth reference for identity, roles, and the space model.
- [Authorization cookbook](./authorization-cookbook.md) — which helper applies when.
- [Issuing credentials](./issuing-credentials-pattern.md) — the first hybrid feature end-to-end.
