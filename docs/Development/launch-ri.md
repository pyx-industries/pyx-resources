---
sidebar_position: 2
tested_with: "tests-untp 36df5a0, Identity Resolver 4.0.1"
last_verified: 2026-12-02
---

# How to Launch a Local UNTP Reference Implementation

:::info
**Here you'll launch your own UNTP Reference Implementation on your local computer. This will enable you to issue your own set of credentials including Digital Product Passports, Digital Facility Records, Digital Traceability Events and more.**

Need help? Join our [💬 UNTP community chat](https://chat.pyx.io/#narrow/stream/25-Community---UNTP-Topics) for live support.
:::

:::note Last checked
These steps were last checked on 2 December 2026 against [uncefact/tests-untp](https://github.com/uncefact/tests-untp) at commit `36df5a0` (Reference Implementation v0.7.3). The project moves quickly; if something here no longer matches, the project's own [Quick Start](https://uncefact.github.io/tests-untp/docs/next/reference-implementation/quick-start) is the source of truth.
:::

## What You'll Be Running

Everything runs in Docker. One command starts all of these:

| Service | What it does | Address |
|---|---|---|
| **Reference Implementation** (`ri`) | Issues and verifies UNTP credentials. Its main interface is a REST API | http://localhost:3003 |
| **Reference Implementation Worker** (`ri-worker`) | Runs background jobs for the Reference Implementation | none |
| **Keycloak** (`keycloak`) | Sign-in server: user logins and API tokens | http://localhost:8080 |
| **Verifiable Credential Service** (`vckit-api`) | Signs and verifies credentials; manages DIDs | http://localhost:3332 |
| **Storage Service** (`storage-service`) | Stores issued credentials (encrypted by default) | http://localhost:3334 |
| **Identity Resolver** (`identity-resolver-service`) | The [Pyx Identity Resolver](./idresolver.md): links identifiers such as GS1 GTINs to their credentials | http://localhost:3000/api/v4 |
| **Object Store** (`identity-resolver-service-object-store`) | MinIO storage for the Identity Resolver | http://localhost:9000 |
| **Databases** (`db`, `ri-db`) | PostgreSQL for the credential service and the Reference Implementation | localhost:5432, localhost:5433 |
| **UNTP Playground** (`untp-playground`) | Checks a credential against the UNTP specification | http://localhost:4000 |
| **Documentation** (`documentation`) | The project's own documentation site | http://localhost:3002 |

## Prerequisites

- **Docker with Docker Compose.** On Windows and macOS, install [Docker Desktop](https://docs.docker.com/desktop/). On Linux, [Docker Engine](https://docs.docker.com/engine/install/) with the Compose plugin is enough.
- **Git** (or download the ZIP from GitHub).
- About **10 GB of free disk space** for the Docker images.

You do **not** need Node.js, Yarn or NVM to run the Reference Implementation this way. Node is only needed if you want to change the Reference Implementation's code (see [Developing the Reference Implementation](#developing-the-reference-implementation) below).

## Skill Level

- Entry Level Developer
- Mid-level Analyst

## Steps

1. **Get the code**
    1. Clone the repository with Git (recommended):

        ```bash
        git clone https://github.com/uncefact/tests-untp.git
        cd tests-untp
        ```

    2. Or download it as a ZIP from https://github.com/uncefact/tests-untp, unzip it, and open a terminal in the `tests-untp` folder.

        ![Download ZIP from GitHub](/img/dev_docs/250821zip.png)

2. **Create your settings file**

    ```bash
    cp .env.example .env
    ```

    The defaults work for local use. This file is required: the stack reads its encryption key and other settings from it.

3. **Check that the ports are free**

    The services need these ports on your computer: **3000, 3002, 3003, 3332, 3334, 4000, 5432, 5433, 8080, 9000, 9090 and 9990**.

    - If **8080** is already used by something else, set another port in `.env`, for example `KEYCLOAK_PORT=8088`. Keycloak will then be at that port instead.
    - Any other port is set directly in `docker-compose.yml`. To change one, create a `docker-compose.override.yml` file rather than editing the original.

4. **Point the Playground at your local credential service**

    In `.env`, find the `VERIFICATION_SERVICE_URL` line and change it to:

    ```bash
    VERIFICATION_SERVICE_URL=http://vckit-api:3332/agent/routeVerificationCredential
    ```

    :::warning Why this matters
    By default the Playground sends credentials to a public verification server that rejects the local token, so every credential fails its "Credential Verification" check, even valid ones.
    :::

5. **Start everything**

    ```bash
    docker compose up -d --build
    ```

    The first run downloads and builds about 10 GB of images and can take 10–15 minutes. Later starts take a minute or two. On first start the Reference Implementation sets up its database and default data automatically.

6. **Check it's running**

    ```bash
    docker compose ps
    ```

    All services should show `Up`, and most should show `(healthy)` after a minute or two. Then:

    ```bash
    curl http://localhost:3003/api/health
    ```

    You should see `{"status":"healthy",...}`.

### The Reference Implementation is now running

The Reference Implementation is **API-first**: its web pages are still being built, so you'll mostly use it through its REST API. Its interactive API documentation is at http://localhost:3003/api-docs.

To issue and verify your first credential, continue to [Create and Verify a Digital Product Passport](./create-verify-dpp.md).

---

## Signing In

You don't need the browser sign-in to use the API (the next guide uses an API token instead), but it's there if you want it.

The local sign-in server comes with two test accounts:

| Username | Password |
|---|---|
| `admin@example.com` | `changeme` |
| `user@example.com` | `changeme` |

:::warning Browser sign-in needs a workaround
With the current settings, browser sign-in fails in two ways: you see **"Unable to sign in"**, and then the login page tries to send you to `keycloak:8080`, an address your browser can't find. To fix both (this needs Keycloak on port **8080**):

1. Create `docker-compose.override.yml` in the `tests-untp` folder (or add to it, if you already made one):

    ```yaml
    services:
      ri:
        environment:
          AUTH_URL: http://localhost:3003
          AUTH_OIDC_AUTHORIZATION_URL: http://keycloak:8080/realms/ri-local/protocol/openid-connect/auth
    ```

2. Add this line to your computer's hosts file (`/etc/hosts` on macOS and Linux, `C:\Windows\System32\drivers\etc\hosts` on Windows; you need admin rights):

    ```
    127.0.0.1 keycloak
    ```

3. Restart the Reference Implementation: `docker compose up -d ri`

Then open http://localhost:3003 and choose **Sign in with Keycloak**. The dashboard is currently a placeholder that shows your user details.
:::

---

## Stopping and Restarting

```bash
docker compose down        # stop everything, keep your data
docker compose up -d       # start again
```

To delete all data and start fresh, run `docker compose down -v`. The Identity Resolver's data is in the `./minio_data` folder, which you also need to delete (on Linux it belongs to root, so use `sudo rm -rf ./minio_data`).

---

## Troubleshooting

### `all predefined address pools have been fully subnetted`

Docker has run out of network ranges, usually because the machine already has many Docker projects. Add this to `docker-compose.override.yml`, creating it if needed (any range that is free on your network will do), then run `docker compose up -d` again:

```yaml
networks:
  default:
    ipam:
      config:
        - subnet: 10.99.0.0/24
```

### `ri` or `untp-playground` stops straight away with `EACCES: permission denied`

The error mentions a folder such as `.../public/icons`. Your copy of the code isn't readable by other users, which is common when your system's default file permissions are strict. In the `tests-untp` folder run:

```bash
chmod -R u+rwX,go+rX .
docker compose build ri untp-playground
docker compose up -d
```

### `port is already allocated`

Another program is using that port. See [step 3](#steps).

### Verifying a stored credential times out after about 10 seconds

The Reference Implementation reads stored credentials back through your computer's published ports. Check that your firewall lets Docker containers reach the host.

---

## Developing the Reference Implementation

Only follow this if you want to change the Reference Implementation's code. It needs **Node.js 22.22.2 or newer** and **pnpm 9.15.4** (installed through Corepack). Yarn and Node 20 no longer work with this project.

```bash
nvm install 22 && nvm use 22
corepack enable
pnpm install
pnpm build
```

Because the Docker stack already runs the Reference Implementation on port 3003, stop that copy first (`docker compose stop ri ri-worker`) and follow the extra Keycloak step in the project's [Local Development](https://github.com/uncefact/tests-untp#local-development) instructions before running `pnpm start` and `pnpm start:worker`.

:::tip
If you don't have NVM, install it from https://github.com/nvm-sh/nvm. If `nvm use` reports that your `.npmrc` has a `prefix` setting that is "incompatible with nvm", run `nvm use --delete-prefix 22`.
:::

---

## Need Interactive Support?

:::info Get Live Help
🚀 **Join our community chat** for real-time assistance with UNTP implementation questions!

[**💬 Chat with UNTP Experts**](https://chat.pyx.io/#narrow/stream/25-Community---UNTP-Topics) - Get instant help from our community of developers and trust architects.
:::

---
