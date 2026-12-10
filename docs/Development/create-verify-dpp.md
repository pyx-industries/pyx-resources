---
sidebar_position: 3
tested_with: "tests-untp 36df5a0, Identity Resolver 4.0.1"
last_verified: 2026-12-02
---

# Create and Verify a UNTP compliant Digital Product Passport

:::info
**Here we will issue a Digital Product Passport, verify it, and make it findable from its product identifier.**

Need help? Join our [💬 UNTP community chat](https://chat.pyx.io/#narrow/stream/25-Community---UNTP-Topics) for live support.
:::

:::note Last checked
These steps were last checked on 2 December 2026 against [uncefact/tests-untp](https://github.com/uncefact/tests-untp) at commit `36df5a0` (Reference Implementation v0.7.3), issuing a UNTP **0.7.0** Digital Product Passport.
:::

## Prerequisites

- A running Reference Implementation. Visit [How to Launch a Local UNTP Reference Implementation](./launch-ri.md) to launch one on your computer.
- A terminal with `curl`. On Windows, use Git Bash or WSL so the commands below work as written.

## How This Works

The Reference Implementation is **API-first**: its web pages are still being built, so you issue credentials by sending requests to its REST API. You'll:

1. Get an API token from the sign-in server (Keycloak).
2. Send the passport's data to the Reference Implementation, which signs and stores it.
3. Download the signed passport and check it in the UNTP Playground.
4. Open it in the Reference Implementation's verify page.
5. Link it to its product identifier in the Identity Resolver, so anyone with the product's barcode number can find it.

You can see and try every API endpoint at http://localhost:3003/api-docs.

## Steps

1. **Get an API token**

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

    :::tip
    Tokens expire after **5 minutes**. If a later step returns `401`, run this step again. If you moved Keycloak off port 8080, use your port in the URL.
    :::

2. **Check which issuer you'll sign with**

    ```bash
    curl -H "Authorization: Bearer $TOKEN" http://localhost:3003/api/v1/dids
    ```

    A new Reference Implementation comes with one ready-to-use issuer: `did:web:uncefact.github.io:project-vckit:test-and-development` (status `ACTIVE`). It's a shared test identity, fine for trying things out but not for real products. The passport below uses it as the issuer.

3. **Issue the Digital Product Passport**

    Save the following as `dpp-request.json`. It describes an example product with GTIN `09359502000034` and serial number `12345`:

    <details>
    <summary>dpp-request.json (click to expand)</summary>

    ```json
    {
      "credentialType": "DigitalProductPassport",
      "version": "0.7.0",
      "storageOptions": { "encrypt": false },
      "credentialPayload": {
        "@context": [
          "https://www.w3.org/ns/credentials/v2",
          "https://vocabulary.uncefact.org/untp/0.7.0/context/"
        ],
        "type": ["DigitalProductPassport", "VerifiableCredential"],
        "id": "https://example.com/credentials/dpp/09359502000034-12345",
        "issuer": {
          "type": ["CredentialIssuer"],
          "id": "did:web:uncefact.github.io:project-vckit:test-and-development",
          "name": "Example Company"
        },
        "validFrom": "2026-01-01T00:00:00Z",
        "name": "Digital Product Passport for Example Product",
        "credentialSubject": {
          "type": ["Product"],
          "id": "https://id.gs1.org/01/09359502000034/21/12345",
          "name": "Example Product",
          "idScheme": {
            "type": ["IdentifierScheme"],
            "id": "https://id.gs1.org/01/",
            "name": "Global Trade Item Number (GTIN)"
          },
          "idGranularity": "item",
          "producedAtFacility": {
            "type": ["Facility"],
            "id": "https://example.com/facility/0001",
            "name": "Example Factory"
          },
          "countryOfProduction": {
            "countryCode": "AU",
            "countryName": "Australia"
          },
          "productCategory": [
            {
              "code": "0000",
              "name": "Example Category",
              "schemeId": "https://example.com/scheme/category",
              "schemeName": "Example Category Scheme"
            }
          ],
          "performanceClaim": [
            {
              "type": ["Claim"],
              "id": "https://example.com/claim/0001",
              "name": "Example Performance Claim",
              "claimDate": "2026-01-01",
              "referenceCriteria": [
                {
                  "type": ["Criterion"],
                  "id": "https://example.com/scheme/example/criterion/0001",
                  "name": "Example Criterion"
                }
              ],
              "conformityTopic": [
                {
                  "type": ["ConformityTopic"],
                  "id": "https://vocabulary.uncefact.org/conformity-topic/supply-chain-traceability",
                  "name": "Supply Chain Traceability"
                }
              ],
              "claimedPerformance": [
                {
                  "metric": {
                    "type": ["PerformanceMetric"],
                    "id": "https://example.com/metric/0001",
                    "name": "Example Metric"
                  },
                  "score": {
                    "code": "PASS",
                    "rank": 1,
                    "definition": "Example performance verified"
                  }
                }
              ]
            }
          ]
        }
      }
    }
    ```

    </details>

    Then send it:

    ```bash
    curl -X POST http://localhost:3003/api/v1/credentials \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d @dpp-request.json
    ```

    You should get `{"credentialId":"..."}`. **Congratulations, you've issued your first Digital Product Passport.** Copy the `credentialId`.

    :::note About `"encrypt": false`
    By default the Reference Implementation **encrypts** stored credentials, so only someone with the key can read them. This guide turns encryption off so you can download and inspect the passport directly. Leave that line out for anything private; the record in the next step then also gives you a `decryptionKey`.
    :::

4. **Get your passport's record**

    ```bash
    curl -H "Authorization: Bearer $TOKEN" http://localhost:3003/api/v1/library/YOUR_CREDENTIAL_ID
    ```

    Note two values from the response:
    - `storageUri`: where the signed passport is stored, e.g. `http://localhost:3334/api/v4/public-data/....json`
    - `digestMultibase`: a fingerprint used to prove the file hasn't been changed

5. **Download the signed passport**

    ```bash
    curl -o vc.json YOUR_STORAGE_URI
    ```

    `vc.json` is the signed credential. It's an `EnvelopedVerifiableCredential`: the passport, signed as a JWT and wrapped in a small JSON envelope.

### Verify Your Product Passport

6. **Check it in the UNTP Playground**
    1. Open the Playground that runs with your Reference Implementation: http://localhost:4000. (There's also an online one at https://test.uncefact.org/untp-playground.)
    2. Drag `vc.json` onto **Add a credential**, or click to select it.
    3. Click the credential to see the checks. All six should be green:

        ![All six Playground checks passing](/img/dev_docs/261202_playground_pass.png)

    :::tip
    If **Credential Verification** is red and everything else is green, your Playground is checking against the wrong verification service. See step 4 of [How to Launch a Local UNTP Reference Implementation](./launch-ri.md).
    :::

7. **Open it in the Reference Implementation's verify page**

    Build this link from the two values in step 4 and open it in your browser:

    ```
    http://localhost:3003/verify?uri=YOUR_STORAGE_URI&digestMultibase=YOUR_DIGEST
    ```

    The page fetches the passport, checks its signature and fingerprint, and shows its type, issuer, validity date and full contents. If a check fails, you see an error instead.

### Find Your Product Passport by Its Product Identifier

The [Identity Resolver](./idresolver.md) connects a product identifier, such as the GTIN in a barcode, to information about that product. Here you'll link GTIN `09359502000034`, serial `12345`, to your passport.

8. **Tell the Identity Resolver about GS1 identifiers**

    A new Identity Resolver doesn't know any identifier types yet. Save this as `gs1-scheme.json`:

    ```json
    {
      "namespace": "gs1",
      "applicationIdentifiers": [
        { "title": "Global Trade Item Number (GTIN)", "label": "GTIN", "shortcode": "gtin", "ai": "01", "type": "I", "qualifiers": ["21"], "regex": "(\\d{12,14}|\\d{8})" },
        { "title": "Serial number", "label": "SERIAL", "shortcode": "ser", "ai": "21", "type": "Q", "regex": "([\\x21-\\x22\\x25-\\x2F\\x30-\\x39\\x41-\\x5A\\x5F\\x61-\\x7A]{0,20})" }
      ]
    }
    ```

    Then register it. `test123` is the local Identity Resolver's development API key:

    ```bash
    curl -X POST http://localhost:3000/api/v4/identifiers \
      -H "Authorization: Bearer test123" \
      -H "Content-Type: application/json" \
      -d @gs1-scheme.json
    ```

    You should see `Application identifier upserted successfully`.

9. **Link your product to its passport**

    Save this as `link.json`, replacing `YOUR_VERIFY_LINK` with the link from step 7 and `YOUR_STORAGE_URI` with the value from step 4:

    ```json
    {
      "namespace": "gs1",
      "identificationKeyType": "gtin",
      "identificationKey": "09359502000034",
      "qualifierPath": "/21/12345",
      "description": "Example Product",
      "active": true,
      "responses": [
        {
          "linkType": "untp:dpp", "title": "Digital Product Passport",
          "targetUrl": "YOUR_VERIFY_LINK", "mimeType": "text/html",
          "defaultLinkType": true, "defaultMimeType": true, "defaultContext": true,
          "context": "au", "hreflang": ["en"], "fwqs": false, "active": true,
          "encryptionMethod": "none", "accessRole": ["untp:accessRole#Anonymous"], "method": "GET", "public": true
        },
        {
          "linkType": "untp:dpp", "title": "Digital Product Passport (credential)",
          "targetUrl": "YOUR_STORAGE_URI", "mimeType": "application/json",
          "defaultLinkType": false, "defaultMimeType": false, "defaultContext": false,
          "context": "au", "hreflang": ["en"], "fwqs": false, "active": true,
          "encryptionMethod": "none", "accessRole": ["untp:accessRole#Anonymous"], "method": "GET", "public": true
        }
      ]
    }
    ```

    The first link is for people (the verify page); the second is for software (the signed passport itself). Register it:

    ```bash
    curl -X POST http://localhost:3000/api/v4/resolver \
      -H "Authorization: Bearer test123" \
      -H "Content-Type: application/json" \
      -d @link.json
    ```

    You should see `Link resolver registered successfully`.

10. **Look up your product**

    Open this in your browser:

    http://localhost:3000/api/v4/gs1/01/09359502000034/21/12345

    The Identity Resolver redirects you to your passport's verify page. This is the same address a GS1 Digital Link barcode or QR code would hold. Software can ask for every link at once instead:

    ```bash
    curl -H "Accept: application/linkset+json" http://localhost:3000/api/v4/gs1/01/09359502000034/21/12345
    ```

:::tip
💡 If you see six green checks in the Playground and your product identifier opens your passport, you've issued a UNTP compliant credential and made it discoverable.
:::

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `401` from the Reference Implementation | Your token has expired (they last 5 minutes). Repeat step 1. |
| `400` when issuing, mentioning `credentialStatus` | Remove `credentialStatus` from your payload; the Reference Implementation adds it itself. |
| `400` with `description should not be empty` or `title should not be empty` when linking a product | The Identity Resolver needs a `description` for the product and a `title` for each link. Add what's missing to `link.json` and repeat step 9. |
| `404` with `Identifier not found` when looking up a product | Step 8 or 9 hasn't been done, or the GTIN or serial number doesn't match. |
| `404` with `Cannot GET /api/1.0.0/...` | Older guides used `/api/1.0.0`. The current Identity Resolver uses `/api/v4`. |
| Verify page shows `Failed to fetch credential: request timed out` | The Reference Implementation can't reach the storage service through your computer's published ports. Check that your firewall lets Docker containers reach the host. |

---

## Need Interactive Support?

:::info Get Live Help
🚀 **Join our community chat** for real-time assistance with UNTP implementation questions!

[**💬 Chat with UNTP Experts**](https://chat.pyx.io/#narrow/stream/25-Community---UNTP-Topics) - Get instant help from our community of developers and trust architects.
:::

---
