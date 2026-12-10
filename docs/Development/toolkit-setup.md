---
sidebar_position: 5
tested_with: "pyx-toolkit 85043e2"
last_verified: 2026-12-11
---

# How to Set Up the Pyx Toolkit

pyx-toolkit adds issuing tools on top of the UNTP Reference Implementation, so you can run your own issuer on your own domain. It has one so far, for Digital Facility Records (DFRs).

Start with the practice issuer that comes with it. It signs for real but keeps nothing, and you don't need an account or a Reference Implementation to use it.

:::note Last checked
These steps were checked on 11 December 2026 on Linux, with [pyx-toolkit](https://github.com/pyx-industries/pyx-toolkit) at commit `85043e2` and Node.js 22.22. The toolkit is new and changes often.

Step 5 hasn't been tried yet. Its settings come from the toolkit's code and the Reference Implementation's docs.
:::

## Before You Start

- [Node.js](https://nodejs.org) 22
- [Git](https://git-scm.com)
- `curl` and `nc`, which the demo uses. Most Macs and Linux computers have both.
- Ports 4100 and 5100 free

## 1. Get the Code and Build It

```bash
git clone https://github.com/pyx-industries/pyx-toolkit
cd pyx-toolkit
npm install
```

Build the packages in this order, because the DFR issuer needs the others first:

```bash
npm run build -w packages/core -w packages/ri-client -w packages/ri-mock
npm run prisma:generate -w packages/dfr-issuer
npm run build -w packages/dfr-issuer
npm install
```

The second `npm install` isn't a mistake. Two of the packages include commands that can only be linked once they're built.

## 2. Run the Demo

```bash
cd apps/example-issuer
npm run demo
```

It starts the practice issuer, issues a DFR, checks it, then stops and deletes it. You should see:

```text
trust.status  : verified
trust.label   : Signature verified
```

## 3. Issue Your Own

Copy the settings file and start the practice issuer:

```bash
cp .env.example .env
npm run mock:ri
```

Leave that running. In a second terminal, go to the same folder (`pyx-toolkit/apps/example-issuer`) and start the app:

```bash
npm run dev
```

In a third, issue a DFR:

```bash
curl -X POST http://localhost:5100/credentials/dfr \
  -H 'Content-Type: application/json' \
  -d '{"credentialName": "My first DFR", "facility": {"name": "Example Farm", "countryOfOperationCode": "AU"}}'
```

Open the `viewUrl` from the reply to see the record and whether its signature checks out. There's no page for it yet, so you'll see plain JSON. The address inside the DFR is a made-up one the example app fills in.

## 4. Make It Yours

Change these in `.env`, then restart the app:

| Setting | What it does |
|---|---|
| `DFR_DID_HOST` | Your domain. Your DFRs are signed as `did:web:<your domain>:users:<username>` |
| `APP_PUBLIC_URL` | The address people reach the app on |
| `PORT` | The port the app uses |

For other people to check your DFRs, `https://<your domain>/users/<username>/did.json` has to reach the app.

The example app has one built-in user and no sign-in, so don't put it on the internet as it is.

### Use Postgres

The app keeps its data in a SQLite file. To use Postgres, change `prisma/schema/00-datasource.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Then add `DATABASE_URL` to `.env` and restart the app. It makes its own tables.

## 5. Connect Your Own Reference Implementation

:::caution Zitadel only for now
The toolkit can only sign in through Zitadel. The Reference Implementation comes with Keycloak, so the two won't connect as they come.
:::

If yours uses Zitadel, change these in `.env`:

| Setting | What to put |
|---|---|
| `RI_BASE_URL` | Your Reference Implementation's address |
| `RI_AUTH_MODE` | `bearer` |
| `RI_OIDC_ISSUER` | Your Zitadel address |
| `RI_OIDC_CLIENT_ID` | Your service account's client ID |
| `RI_OIDC_CLIENT_SECRET` | Its secret. Keep `.env` out of Git |
| `RI_OIDC_AUDIENCE` | Your Zitadel project's ID. It has to match `AUTH_OIDC_SERVICE_ACCOUNT_AUDIENCE` in the Reference Implementation |

The Reference Implementation has its own page on [setting up Zitadel](https://uncefact.github.io/tests-untp/docs/next/reference-implementation/authentication/idp-requirements).

## Troubleshooting

| What you see | What to do |
|---|---|
| `Cannot find module '@pyx/ri-client'` | The packages were built out of order. Run the four build commands in step 1 |
| `pyx-ri-mock: command not found` | Run `npm install` again from the `pyx-toolkit` folder, after building |
| `RI /api/v1/credentials -> HTTP 400` after restarting the practice issuer | It forgot your keys when it stopped. Stop the app, delete `prisma/schema/dev.db`, and start it again |
| `Zitadel token request failed ... HTTP 404` | Your `RI_OIDC_ISSUER` isn't a Zitadel address. Keycloak doesn't work yet |
| `404 Not Found` when installing `@pyx/...` in your own project | The packages aren't on npm yet. Use them from inside this repo |
