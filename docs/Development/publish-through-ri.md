---
sidebar_position: 4
tested_with: "tests-untp 36df5a0, Identity Resolver 4.0.1"
---

# Publish a Product Passport through the Reference Implementation

:::info
**This guide issues a Digital Product Passport and lets the Reference Implementation publish its link to the Identity Resolver for you.**

It is for developers and analysts who can run the local Docker stack and use `curl`. You need about 30 minutes.

At the end you have a passport for GTIN `09359502000034`, serial `12345`, issued by the Reference Implementation, and the identifier resolves to the passport through the Identity Resolver.

Need help? Join our [UNTP community chat](https://chat.pyx.io/#narrow/stream/25-Community---UNTP-Topics) for live support.
:::

## Before you start

- A running Reference Implementation, started as in [How to Launch a Local UNTP Reference Implementation](./launch-ri.md). This guide assumes a first start without a custom seed, so the stack has no registrars, schemes or identifiers of its own.
- A terminal with `curl`. On Windows, use Git Bash or WSL so the commands work as written.
- The API token from step 1. It is the same service-account token used in [Create and Verify a Digital Product Passport](./create-verify-dpp.md), and it expires after 5 minutes.

You create a registrar, a scheme and one identifier through the Reference Implementation's API. The API does not register a new namespace with the Identity Resolver, so step 4 does that once by hand. After that, the Reference Implementation publishes each passport you issue.

The commands use three values that earlier steps return. `REGISTRAR_ID` comes from step 2, `SCHEME_ID` from step 3 and `IDENTIFIER_ID` from step 5.

## Steps

1. **Get a token**

    ```bash
    curl -X POST http://localhost:8080/realms/ri-local/protocol/openid-connect/token \
      -d grant_type=client_credentials \
      -d client_id=ri-service-account \
      -d client_secret=changeme
    ```

    Copy the long `access_token` value from the response and save it in your terminal:

    ```bash
    TOKEN=paste-the-access_token-here
    ```

    {/* <!-- TO TEST: the token request returns 200 and the response carries a non-empty access_token --> */}
    You should see a JSON object with `access_token`, `expires_in` and `token_type`. If a later step returns `401`, the token has expired. Repeat this step.

    {/* Source: tests-untp documentation, reference-implementation/authentication/authentication.md, "Obtaining a token". */}

2. **Create a registrar**

    A registrar is the authority that owns the identifier scheme. Save this as `registrar.json`. The API requires `name`, `namespace` and `url`; the seed makes `url` optional, the API does not. Leave out `idrServiceInstanceId` so the tenant's default Identity Resolver instance is used.

    ```json
    {
      "name": "GS1",
      "namespace": "gs1",
      "url": "https://www.gs1.org"
    }
    ```

    ```bash
    curl -X POST http://localhost:3003/api/v1/registrars \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d @registrar.json
    ```

    {/* <!-- TO TEST: registrar create returns 201 and GET /api/v1/registrars/{id} shows namespace gs1 --> */}
    You should get `201 Created` with the registrar, including its `id`. Copy it:

    ```bash
    REGISTRAR_ID=paste-the-registrar-id-here
    ```

    {/* Source: tests-untp documentation, reference-implementation/api/registrars.md, "Create a registrar". */}

3. **Create the GTIN scheme**

    The scheme defines what a valid GTIN looks like and which qualifiers it accepts. Save this as `scheme.json`. The `primaryKey` is `gtin`, because that is the shortcode the Identity Resolver document in step 4 uses. The qualifier key `21` is the GS1 application identifier for a serial number.

    ```json
    {
      "registrarId": "REGISTRAR_ID",
      "name": "GS1 Global Trade Item Number",
      "primaryKey": "gtin",
      "validationPattern": "^\\d{14}$",
      "linkTemplate": "/{primaryKey}/{value}",
      "qualifiers": [
        {
          "key": "21",
          "description": "Serial Number",
          "validationPattern": "^[A-Za-z0-9]{1,20}$"
        }
      ]
    }
    ```

    ```bash
    curl -X POST http://localhost:3003/api/v1/schemes \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d @scheme.json
    ```

    {/* <!-- TO TEST: scheme create returns 201 and GET /api/v1/schemes/{id} shows the registrar, primaryKey gtin, the pattern and the qualifier --> */}
    You should get `201 Created` with the scheme, including its `id` and the `qualifiers` array. Copy the `id`:

    ```bash
    SCHEME_ID=paste-the-scheme-id-here
    ```

    {/* Source: tests-untp documentation, reference-implementation/api/identifiers.md, "Create an identifier scheme". */}

4. **Register the GS1 namespace with the Identity Resolver**

    The Reference Implementation saves a registrar and scheme created through its API in its own database. It does not send the namespace to the Identity Resolver, so a publish under `gs1` fails with a 404 until you register it. The seed does this automatically for seeded schemes; for a scheme you create yourself, you do it once.

    Save this as `gs1-scheme.json`. It is the same document as step 8 of [Create and Verify a Digital Product Passport](./create-verify-dpp.md). The `shortcode` must equal the scheme's `primaryKey` (`gtin`). The `ai` value (`01`) is the code the public resolution URL uses.

    ```json
    {
      "namespace": "gs1",
      "applicationIdentifiers": [
        { "title": "Global Trade Item Number (GTIN)", "label": "GTIN", "shortcode": "gtin", "ai": "01", "type": "I", "qualifiers": ["21"], "regex": "(\\d{12,14}|\\d{8})" },
        { "title": "Serial number", "label": "SERIAL", "shortcode": "ser", "ai": "21", "type": "Q", "regex": "([\\x21-\\x22\\x25-\\x2F\\x30-\\x39\\x41-\\x5A\\x5F\\x61-\\x7A]{0,20})" }
      ]
    }
    ```

    `test123` is the local resolver's development API key:

    ```bash
    curl -X POST http://localhost:3000/api/v4/identifiers \
      -H "Authorization: Bearer test123" \
      -H "Content-Type: application/json" \
      -d @gs1-scheme.json
    ```

    You should see `Application identifier upserted successfully`. The call is an upsert, so it replaces the whole application-identifier list for `gs1`. Check what the resolver now holds:

    ```bash
    curl -H "Authorization: Bearer test123" \
      "http://localhost:3000/api/v4/identifiers?namespace=gs1"
    ```

    {/* <!-- TO TEST: GET /api/v4/identifiers?namespace=gs1 returns the GTIN and serial application identifiers --> */}
    You should see the `gs1` namespace with the two application identifiers.

    {/* Source: tests-untp documentation, reference-implementation/operations/custom-seed.md, "Identity Resolver (IDR) registrations"; Pyx Identity Resolver developer guide, "Identifier Management"; tests-untp issue #750. */}

5. **Create the identifier**

    An identifier is one value under the scheme. Save this as `identifier.json`. The value must match the scheme's `validationPattern`: 14 digits.

    ```json
    {
      "schemeId": "SCHEME_ID",
      "value": "09359502000034"
    }
    ```

    ```bash
    curl -X POST http://localhost:3003/api/v1/identifiers \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d @identifier.json
    ```

    {/* <!-- TO TEST: identifier create returns 201; a non-matching value returns 400 and a duplicate returns 409 --> */}
    You should get `201 Created` with the identifier, including its `id`. Copy it:

    ```bash
    IDENTIFIER_ID=paste-the-identifier-id-here
    ```

    {/* Source: tests-untp documentation, reference-implementation/api/identifiers.md, "Create an identifier". */}

6. **Optional: add master data**

    Publishing does not need master data. It needs the identifier from step 5. Master data links the stored credential to a product, facility or organisation record, and it gives the published link its description. Skip this step if you only want the passport to resolve.

    Run the calls in order. Put the organisation's `id` in `ORGANISATION_ID` before the facility call, and the facility's `id` in `FACILITY_ID` before the product call. The product points at the identifier from step 5.

    ```bash
    curl -X POST http://localhost:3003/api/v1/organisations \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d '[ { "name": "Example Company" } ]'
    ```

    ```bash
    curl -X POST http://localhost:3003/api/v1/facilities \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d '[ { "name": "Example Factory", "operatingOrganisationId": "ORGANISATION_ID" } ]'
    ```

    ```bash
    curl -X POST http://localhost:3003/api/v1/products \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d '[ { "name": "Example Product", "level": "MODEL", "producedByOrganisationId": "ORGANISATION_ID", "manufacturingFacilityId": "FACILITY_ID", "primaryIdentifierId": "IDENTIFIER_ID" } ]'
    ```

    {/* <!-- TO TEST: all three create calls return 201 and the product detail shows the identifier value 09359502000034 --> */}
    You should get `201 Created` from each call, with an array that holds the new record. The product detail then shows the identifier value `09359502000034`.

    The match is exact and tenant-scoped. For a DPP 0.7.0 the Reference Implementation reads `modelNumber` for the product, `producedAtFacility.registeredId` for the facility and `relatedParty[].party.registeredId` for organisations. The payload in step 7 carries only `modelNumber`, so only the product record links. To link the others, give them primary identifiers of their own and add the matching `registeredId` values to the payload.

    {/* Source: tests-untp documentation, reference-implementation/api/organisations.md, api/facilities.md and api/products.md; tests-untp issue #738, comment on the DPP 0.7.0 fields. */}

7. **Issue the passport with publishing switched on**

    Save this as `dpp-request.json`. It is the payload from step 3 of [Create and Verify a Digital Product Passport](./create-verify-dpp.md) with two changes: `modelNumber` is set to the identifier value, and `publishingOptions` turns publishing on with the serial in `qualifierPath`.

    ```json
    {
      "credentialType": "DigitalProductPassport",
      "version": "0.7.0",
      "storageOptions": { "encrypt": false },
      "publishingOptions": { "publish": true, "qualifierPath": "/21/12345" },
      "credentialPayload": {
        "@context": [
          "https://www.w3.org/ns/credentials/v2",
          "https://vocabulary.uncefact.org/untp/0.7.0/context/"
        ],
        "type": ["DigitalProductPassport", "VerifiableCredential"],
        "id": "https://example.com/credentials/dpp/09359502000034-12345",
        "issuer": { "type": ["CredentialIssuer"], "id": "did:web:uncefact.github.io:project-vckit:test-and-development", "name": "Example Company" },
        "validFrom": "2026-01-01T00:00:00Z",
        "name": "Digital Product Passport for Example Product",
        "credentialSubject": {
          "type": ["Product"],
          "id": "https://id.gs1.org/01/09359502000034/21/12345",
          "name": "Example Product",
          "modelNumber": "09359502000034",
          "idScheme": { "type": ["IdentifierScheme"], "id": "https://id.gs1.org/01/", "name": "Global Trade Item Number (GTIN)" },
          "idGranularity": "item",
          "producedAtFacility": { "type": ["Facility"], "id": "https://example.com/facility/0001", "name": "Example Factory" },
          "countryOfProduction": { "countryCode": "AU", "countryName": "Australia" },
          "productCategory": [ { "code": "0000", "name": "Example Category", "schemeId": "https://example.com/scheme/category", "schemeName": "Example Category Scheme" } ],
          "performanceClaim": [
            {
              "type": ["Claim"],
              "id": "https://example.com/claim/0001",
              "name": "Example Performance Claim",
              "claimDate": "2026-01-01",
              "referenceCriteria": [ { "type": ["Criterion"], "id": "https://example.com/scheme/example/criterion/0001", "name": "Example Criterion" } ],
              "conformityTopic": [ { "type": ["ConformityTopic"], "id": "https://vocabulary.uncefact.org/conformity-topic/supply-chain-traceability", "name": "Supply Chain Traceability" } ],
              "claimedPerformance": [
                {
                  "metric": { "type": ["PerformanceMetric"], "id": "https://example.com/metric/0001", "name": "Example Metric" },
                  "score": { "code": "PASS", "rank": 1, "definition": "Example performance verified" }
                }
              ]
            }
          ]
        }
      }
    }
    ```

    ```bash
    curl -X POST http://localhost:3003/api/v1/credentials \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d @dpp-request.json
    ```

    {/* <!-- TO TEST: issue returns 201 with a credentialId and no warning in the publish set --> */}
    You should get `201 Created` with `{"credentialId":"..."}` and no warnings. If a warning appears, note its exact code and fix the named prerequisite before you issue again. The credential is issued either way.

    The serial number does not come from the payload. Without `qualifierPath` the link is published for the product model at `/`, not for the serial. Set `publishingOptions.identifierSchemeId` only when the same value exists under more than one scheme.

    {/* Source: tests-untp documentation, reference-implementation/api/credentials.md, "Stage 8: IDR Publishing (Optional)" and the publishing options table. */}

8. **Look it up through the Identity Resolver**

    Open this in your browser:

    ```
    http://localhost:3000/api/v4/gs1/01/09359502000034/21/12345
    ```

    {/* <!-- TO TEST: with the default untp:dpp link and text/html, the browser URL redirects to the RI verify page at http://localhost:3003/verify --> */}
    The Identity Resolver should redirect you to the passport's verify page. The path uses the `ai` code `01` for the GTIN; the shortcode `gtin` also resolves, but `01` is the standard public form. Software can ask for every link at once:

    ```bash
    curl -H "Accept: application/linkset+json" \
      http://localhost:3000/api/v4/gs1/01/09359502000034/21/12345
    ```

    {/* <!-- TO TEST: the linkset has an entry for the DPP link type whose href points at the published verify page and credential --> */}
    You should see a linkset with an entry for the DPP link type that points at your passport. The `Accept` header asks for the linkset; without it, the same URL redirects to the default target.

    {/* Source: Pyx Identity Resolver developer guide, "Link Resolution"; tests-untp documentation, reference-implementation/api/credentials.md, "Human verification link". */}

:::tip[Why publish through the Reference Implementation]
Publishing is one call at issuance. The Reference Implementation resolves the identifier, picks the resolver from the scheme, registrar or tenant default, and registers the link for you, including a link to its own verify page built from `RI_APP_URL`. Doing it by hand means more calls, and the hand-made link can drift from the credential you issued.
:::

## Troubleshooting

| Problem | What you see | What to do |
|---|---|---|
| The payload has no identifier to publish under (`PUBLISH_REFERENCE_MISSING`) | A `PUBLISH_REFERENCE_MISSING` warning in a `201` response. | Add `"modelNumber": "09359502000034"` to `credentialSubject` and issue again. For other credential types, use the identifier field their bridge reads. |
| The identifier is not registered (`PUBLISH_IDENTIFIER_UNKNOWN`) | A `PUBLISH_IDENTIFIER_UNKNOWN` warning in a `201` response. | Create the identifier under the scheme (step 5). If you set `publishingOptions.identifierSchemeId`, check that the named scheme holds the value. |
| The value is under two schemes (`PUBLISH_IDENTIFIER_AMBIGUOUS`) | A `PUBLISH_IDENTIFIER_AMBIGUOUS` warning in a `201` response. | Set `publishingOptions.identifierSchemeId` to `SCHEME_ID` and issue again. |
| The scheme or registrar is incomplete (`PUBLISH_SCHEME_INCOMPLETE`) | A `PUBLISH_SCHEME_INCOMPLETE` warning in a `201` response. | Check that the scheme has `primaryKey` and the registrar has `namespace` (steps 2 and 3). |
| The resolver rejects the link (`IDR_PUBLISH_FAILED`) | `IDR_PUBLISH_FAILED` with a 404 and `Identifier not found`. | The namespace is not registered with the resolver. Do step 4, then issue again. |
| `401` from the Reference Implementation | `401 Unauthorized`. | The token has expired (it lasts 5 minutes). Repeat step 1. |
