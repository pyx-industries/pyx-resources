---
sidebar_position: 5
---

# Issuing credentials

> **This page is a work-in-progress stub.** The outline below shows what's coming. If you need the finished version sooner, [open an issue](https://github.com/pyx-industries/pyx-resources/issues).

How credential issuance works in the community dashboard today, and how it's evolving toward supporting initiative-scoped credentials.

## Today: user-only

Credentials are issued **to a user, through the user's DID**. The DFR issuer takes a facility, binds it to the issuing user's `UserDid`, and emits via the UNTP Reference Implementation at `ri.community.pyx.io`.

- Data: `IssuedDfr` has FK `userDidId` → `UserDid`. No space binding.
- Route: `POST /api/dfr/issue`.
- Verification: via the RI library.

## Where it's going: hybrid

The roadmap moves issuance toward the **hybrid pattern** described in [User and initiative contexts](./user-and-initiative-contexts.md) — a user issues credentials either personally or scoped to an initiative they act in.

Two shifts have to land first:

1. **Polymorphic refactor** — `IssuedDfr` becomes `IssuedCredential` with a type discriminator, so adding a credential type is a UX change in `apps/web`, not a schema migration.
2. **Nullable `spaceId`** on the unified table — null means personal, set means the credential is scoped to that initiative.

Once both land, the authorization rule falls out: owner check always, plus the space visibility + role checks when `spaceId` is set.

## To be written

- The DFR issuer flow end-to-end (component diagram + file references)
- How the Pyx RI works today — what it issues, what it stores, what verification looks like
- The polymorphic schema shape, in detail
- Worked examples of hybrid issuance: a chair issues a DCR under an initiative; an architect issues a DCC referencing an initiative scheme
- Open design questions: is the initiative the subject, the issuer, or the audience of the credential?
- How credential-to-initiative binding affects the IDR graph

See also: [User and initiative contexts](./user-and-initiative-contexts.md).
