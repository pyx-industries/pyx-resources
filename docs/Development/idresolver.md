---
sidebar_position: 4
tested_with: "Identity Resolver 4.1.0 and 4.0.1"
last_verified: 2026-12-10
---

# Pyx Identity Resolver

This Knowledge Base page explains what an identity resolver is, how it relates to the UN Transparency Protocol (UNTP), and what the Pyx implementation provides.

It is intended for technical implementers and trust architects working on registry-based assurance, digital product labelling, decentralised identifiers, or system-wide traceability in trade, ESG, and supply chain ecosystems.

:::note Version
This page was checked on 10 December 2026 against **Pyx Identity Resolver 4.0.1**, the version bundled with the [UNTP reference implementation](https://github.com/uncefact/tests-untp), and against the newest version, **4.1.0**. The steps work the same on both. The [IDR documentation](https://pyx-industries.github.io/pyx-identity-resolver/) has a separate version for each release.
:::

Looking for the latest guidance on using the Pyx Identity Resolver (IDR) Service? Check out the full set of updated documentation here:

👉 [pyx-industries.github.io/pyx-identity-resolver](https://pyx-industries.github.io/pyx-identity-resolver/)

## What is an Identity Resolver?

An identity resolver is a web-based service that accepts a machine-readable identifier (like a barcode, QR code, URL, or decentralised identifier (DID)) and returns the data linked to it.

That means it "resolves" the identifier, or redirects, to structured links to authoritative data sources. This enables systems, from handheld scanners to compliance platforms, to retrieve context-specific information for traceability, certification, regulatory reporting and more.

An identity resolver is not a registry or primary data store. It acts as a routing and resolution layer that connects identifiers to the systems or authorities that hold the relevant data.

## How Identity Resolvers fit within the UN Transparency Protocol (UNTP)

UNTP treats an Identity Resolver as a core component of its trust architecture. In a UNTP-aligned architecture, the resolver sits between identifiers (labels, DIDs, digital links) and the authoritative data sources that issue or store verifiable information.

It enables the [discover → resolve → verify workflow](https://untp.unece.org/docs/specification/IdentityResolver/) by returning verifiable data about the product, component, or facility associated with a given identifier.

UNTP-aligned resolvers must support both:

- Registry-managed identifiers (e.g. GTINs or location codes assigned by authorities)
- Self-assigned identifiers, such as DIDs (Decentralised Identifiers) controlled by the entity itself

The resolver supports discoverability, resolvability, and verifiability, to enable interoperable digital product passports, facility records, and other cross-system trust mechanisms.

## What the Pyx Identity Resolver Does

The Pyx Identity Resolver is an open source tool that:

- Resolves identifiers (such as GS1 Digital Links, DIDs, or other URI-compatible schemes)
- Connects those identifiers to structured data about products, organisations, credentials, or events
- Lets anyone resolve identifiers, while creating and changing links needs an API key
- Lets you tag each link with the roles it is meant for (for example customer or auditor), so a client can ask for just the links that matter to it
- Works across multiple identifier types, including custom schemes used in specific sectors
- Deploys easily as a containerised app or [serverless function for AWS Lambda environments](https://pyx-industries.github.io/pyx-identity-resolver/docs/deployment-guide/serverless)

The Pyx Identity Resolver is embedded in the [UNTP reference implementation](https://github.com/uncefact/tests-untp) and is currently deployed in UNTP-aligned pilot environments and production trade scenarios.

**Example Use Cases:**

- Linking sustainability credentials to Scope 3 emissions claims
- Enabling decentralised Digital Product Passports for regulated goods
- Connecting batch-level identifiers to verifiable origin and processing data
- Powering circular economy programs through repair, reuse, and material data links
- Supporting dynamic food labelling, including location-specific QR code content
- Publishing and updating certified links for audits or registries without new infrastructure

## How the Pyx Identity Resolver has evolved in practice

As the Pyx Identity Resolver has been implemented in real-world UNTP-aligned environments, several capabilities have been introduced to support production use:

- **Links can be managed individually**
  Each link is treated as its own object, with its own identifier, lifecycle, and version history. Links can be updated or removed without re-registering the full set.
- **Previous target URLs are kept**
  When a link's target URL changes, the old URL stays in the resolution response as a `predecessor-version` link ([RFC 6903](https://www.rfc-editor.org/rfc/rfc6903)), so earlier versions can still be found for audit and verification. Other changes, such as a new title, replace the old value.
- **Role-based filtering**
  A client can add `?accessRole=` (for example `customer`, `auditor`) to get only the links tagged for that role, plus any untagged links. Without it, every link is returned. Role tags make responses more relevant; they don't keep anything secret. To limit who can read the data behind a link, encrypt the target and share the key only with the parties who should see it (the [IDR documentation](https://pyx-industries.github.io/pyx-identity-resolver/) covers `encryptionMethod` and `decryptionKey`).
- **Structured and validated link types**
  Link types follow a defined `prefix:key` format and align with recognised vocabularies (e.g. GS1 and UNTP), improving interoperability across systems.
- **Dynamic resolution of live data**
  Responses are constructed at request time from active links, ensuring that resolved data reflects the current state of the system.

These capabilities make the resolver suitable for production environments where data changes often, different parties need different links, and earlier versions must stay findable.

## Try it locally

This takes about 10 minutes. You need Docker and a copy of the UNTP reference implementation (see [How to Launch a Local UNTP Reference Implementation](./launch-ri.md)). The example links point at `example.com`, so you don't need anything else running.

1. **Start the Identity Resolver**

    In your `tests-untp` folder:

    ```bash
    docker compose up -d identity-resolver-service
    ```

    This starts the resolver and its storage. If you've already started the whole reference implementation, it's already running. Check it:

    ```bash
    curl http://localhost:3000/api/v4/health-check
    ```

    You should see `{"status":"OK"}`. The resolver describes itself at http://localhost:3000/api/v4/.well-known/resolver, and you can try every endpoint at http://localhost:3000/api-docs.

2. **Tell it about GS1 identifiers**

    A new Identity Resolver doesn't know any identifier types. Save this as `gs1-scheme.json`:

    ```json
    {
      "namespace": "gs1",
      "applicationIdentifiers": [
        { "title": "Global Trade Item Number (GTIN)", "label": "GTIN", "shortcode": "gtin", "ai": "01", "type": "I", "qualifiers": ["21"], "regex": "(\\d{12,14}|\\d{8})" },
        { "title": "Serial number", "label": "SERIAL", "shortcode": "ser", "ai": "21", "type": "Q", "regex": "([\\x21-\\x22\\x25-\\x2F\\x30-\\x39\\x41-\\x5A\\x5F\\x61-\\x7A]{0,20})" }
      ]
    }
    ```

    Register it. `test123` is the local resolver's development API key; a real deployment uses its own key:

    ```bash
    curl -X POST http://localhost:3000/api/v4/identifiers \
      -H "Authorization: Bearer test123" \
      -H "Content-Type: application/json" \
      -d @gs1-scheme.json
    ```

    You should see `Application identifier upserted successfully`.

3. **Register links for a product**

    This links GTIN `09359502000034`, serial `67890`, to two things: a product passport for anyone, and an audit certificate tagged for auditors. Save it as `idr-link.json`:

    ```json
    {
      "namespace": "gs1",
      "identificationKeyType": "gtin",
      "identificationKey": "09359502000034",
      "qualifierPath": "/21/67890",
      "description": "Example product",
      "active": true,
      "responses": [
        {
          "linkType": "untp:dpp", "title": "Product passport",
          "targetUrl": "https://example.com/dpp.json", "mimeType": "application/json",
          "defaultLinkType": true, "defaultMimeType": true, "defaultContext": true,
          "context": "au", "hreflang": ["en"], "fwqs": false, "active": true,
          "accessRole": ["untp:accessRole#Anonymous"]
        },
        {
          "linkType": "untp:dcc", "title": "Audit certificate",
          "targetUrl": "https://example.com/audit.json", "mimeType": "application/json",
          "defaultLinkType": false, "defaultMimeType": false, "defaultContext": false,
          "context": "au", "hreflang": ["en"], "fwqs": false, "active": true,
          "accessRole": ["untp:accessRole#Auditor"]
        }
      ]
    }
    ```

    ```bash
    curl -X POST http://localhost:3000/api/v4/resolver \
      -H "Authorization: Bearer test123" \
      -H "Content-Type: application/json" \
      -d @idr-link.json
    ```

    You should see `Link resolver registered successfully`.

4. **Resolve the identifier**

    This is what a phone does when it scans the product's QR code:

    ```bash
    curl -I http://localhost:3000/api/v4/gs1/01/09359502000034/21/67890
    ```

    You get `302 Found` with `Location: https://example.com/dpp.json` (the default link) and a `Link:` header listing the other links. Software that wants every link asks for a linkset instead:

    ```bash
    curl -H "Accept: application/linkset+json" \
      http://localhost:3000/api/v4/gs1/01/09359502000034/21/67890
    ```

    The response lists both the passport and the audit certificate.

5. **Filter by role**

    ```bash
    curl -H "Accept: application/linkset+json" \
      "http://localhost:3000/api/v4/gs1/01/09359502000034/21/67890?linkType=all&accessRole=auditor"
    ```

    Now only the audit certificate comes back. In step 4, without `accessRole`, it was returned to everyone: role tags filter results, they don't restrict access.

6. **Change a link and see its history**

    List the product's links and copy the `linkId` of the audit certificate:

    ```bash
    curl -H "Authorization: Bearer test123" \
      "http://localhost:3000/api/v4/resolver/links?namespace=gs1&identificationKeyType=01&identificationKey=09359502000034&qualifierPath=/21/67890"
    ```

    Point it at a new file, replacing `LINK_ID`:

    ```bash
    curl -X PUT http://localhost:3000/api/v4/resolver/links/LINK_ID \
      -H "Authorization: Bearer test123" \
      -H "Content-Type: application/json" \
      -d '{"targetUrl": "https://example.com/audit-v2.json"}'
    ```

    Run the linkset request from step 4 again. The audit certificate now points at `audit-v2.json`, and the old `audit.json` is still listed with `"rel": ["predecessor-version"]`.

### Troubleshooting

| What you see | What to do |
|---|---|
| `Identifier not found` or `Cannot resolve link resolver` (404) | Register the scheme (step 2) and the link (step 3) first. With `accessRole`, a 404 means no link is tagged for that role. |
| `description should not be empty` or `title should not be empty` (400) when registering links (step 3) | The resolver needs a `description` for the product and a `title` for each link. Add what's missing to `idr-link.json` and repeat step 3. |
| `Invalid API Key` (401) | Add `-H "Authorization: Bearer test123"` to requests that create or change something. |
| `Cannot GET /api/1.0.0/...` | Older guides used `/api/1.0.0`. Version 4 uses `/api/v4`. |
| `connection refused` on port 3000 | Check `docker compose ps`. If something else uses port 3000, change the `3000:3000` mapping in `docker-compose.yml`. |

## Standards compliance

The IDR implements the following open standards so that identifiers and links work consistently across different systems and organisations. You do not need to understand these standards to use the service because the IDR handles compliance for you.

- [**ISO 18975**](https://www.iso.org/standard/85540.html) — Defines a universal way to turn identifiers into web addresses. This is the standard that governs how resolver URLs are structured, so that any client that understands ISO 18975 can resolve identifiers from any compliant resolver.
- [**RFC 9264**](https://datatracker.ietf.org/doc/html/rfc9264) — Defines the linkset format, which is the structured JSON format the resolver uses to return a set of links. When you ask the resolver "what links exist for this identifier?" the response follows this format.
- [**RFC 8288**](https://datatracker.ietf.org/doc/html/rfc8288) — The web standard for Link headers. The resolver includes Link headers in HTTP responses so that clients can discover related resources through standard HTTP mechanisms.
- [**GS1 Digital Link**](https://ref.gs1.org/standards/digital-link/1.1.3/) — A real-world implementation of these standards for product barcodes. If you are working with GS1 identifiers (GTINs, GLNs, SSCCs), the IDR supports the GS1 Digital Link standard out of the box. But the IDR is not limited to GS1; it works with any identifier scheme you define.

The IDR is released under the Apache License 2.0, a permissive open-source license that allows commercial use and integration into proprietary systems.

## Need Interactive Support?

:::info Get Live Help
🚀 **Join our community chat** for real-time assistance with UNTP implementation questions!

[**💬 Chat with UNTP Experts**](https://chat.pyx.io/#narrow/stream/25-Community---UNTP-Topics) - Get instant help from our community of developers and trust architects.
:::
