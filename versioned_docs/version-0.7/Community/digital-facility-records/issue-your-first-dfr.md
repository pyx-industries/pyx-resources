---
sidebar_position: 3
sidebar_label: Issue a Digital Facility Record
description: Issue, share and verify a sample UNTP Digital Facility Record using your free Pyx Community account.
keywords:
  - Pyx DFR Issuer
  - issue a Digital Facility Record
  - DFR
  - UNTP
  - verifiable credentials
  - credential issuance
---

# Issue a Digital Facility Record with the Pyx DFR Issuer

This Knowledge Base page provides step-by-step instructions for issuing, sharing and verifying a sample Digital Facility Record (DFR) using the Pyx DFR issuer.

With a free Pyx Community account, you can issue a digitally signed, verifiable credential by filling in one form. You do not need any technical knowledge, and there is nothing to install. Pyx signs the credential on your behalf and provides a link and QR code that you can share with others.

**Please note:** The free Pyx DFR issuer is intended for training, educational, planning and demonstration purposes. Every credential carries a notice saying that it is not for production use.

👉 [Access the Pyx DFR issuer](https://community.pyx.io/)

**Related resources:**

- [What is a Digital Facility Record?](./digital-facility-record.md)
- [Pyx Digital Facility Record (DFR) Issuer](./pyx-dfr-issuer.md)
- To learn how to model and structure a DFR, see "Modelling your first DFR" in [UNTP Credential Mapping](../../Trust_Architecture/TA-stage2-datamapping.md).

## How to issue a Digital Facility Record

### Step 1: Sign in to the Pyx Community

Sign in to your account at [community.pyx.io](https://community.pyx.io/).

If you do not already have an account, you can register for free. Select **Log in**, then **Register**.

### Step 2: Access the Pyx DFR issuer

Navigate to **Credentials** in the community menu and select **Issue a DFR**.

![The Credentials page in the Pyx Community, with the Issue a DFR and My credentials buttons](img/261211dfr01.png)

The first time you do this, a decentralised identifier (DID) is automatically created for you. It takes a moment. Pyx uses this identity to digitally sign your credentials on your behalf.

You do not need to establish your own digital identity or manage cryptographic keys to use the tool.

### Step 3: Enter your facility information

Fields marked with a red star are required.

| Field | What to enter | Example |
|---|---|---|
| **Credential name** * | A name for this record | Sunny Acres Facility Record |
| **Facility name** * | The name of the facility | Sunny Acres Farm |
| **Country of operation** * | Where the facility operates | Australia (AU) |
| **Functions** * | What happens at the facility. Select one or more. **Manufacturing** is already selected, so turn it off if it does not fit | Agriculture |
| **Description** | A short description of the facility, such as its operations, products, scale or certifications | Family-run macadamia farm. |
| **Address** * | Street address, postal code, locality / city, region / state and country | 123 Rural Road, 2481, Byron Bay, NSW, Australia (AU) |

**Important:** The resulting DFR will be publicly accessible. Do not include confidential or commercially sensitive information. You can use sample facility information for training and demonstration purposes.

![The facility form, completed for Sunny Acres Farm with Agriculture selected](img/261211dfr02.png)

You can leave the rest of the form empty for your first record:

- **Internal name:** A note for yourself. It is not included in the DFR.
- **Location:** A Plus Code, or latitude and longitude.
- **Mined materials** and **secondary (recycled or scrap) materials:** Which materials the facility uses, their share by weight and the country they come from.
- **External conformity credentials:** Links to certificates you already have.

### Step 4: Issue your Digital Facility Record

Check your details first, because you cannot change a DFR after you have issued it. Then select **Issue DFR** at the bottom of the form. If the button is grey, a required field is still empty.

You will see **DFR issued**, with a summary of the record.

### Step 5: View your Digital Facility Record

Select **View credential**. Your Digital Facility Record opens in a new tab as a human-readable web page displaying:

- The facility information you provided.
- Your digital identifier as the credential issuer.
- The credential's signature verification status.
- A link and QR code for sharing the credential.
- A notice indicating that the credential is intended for training and educational purposes.

![The public page for Sunny Acres Farm, showing the facility information, the issuer and Signature verified at the top right](img/261211dfr03.png)

## Sharing your Digital Facility Record

Each DFR has its own publicly accessible web page.

To share your DFR, scroll down to **Share this credential**. Select **Copy link** and send the link, or let someone scan the QR code. Recipients do not need a Pyx Community account to access the record.

This enables you to demonstrate how interoperable facility information can be shared with colleagues, customers, members of industry associations and other stakeholders.

You can also download the signed, machine-readable credential. Select **Download (.json)** at the top of the page. The file can be read by software that supports UNTP credentials.

## Verifying your Digital Facility Record

When someone opens your DFR, the credential's digital signature is checked, and the page displays **Signature verified** when verification is successful.

This enables recipients to check that the credential was signed using a key associated with the issuer's digital identity and that its contents have not been altered since issuance.

Verification of the digital signature does not independently establish the accuracy of the facility information contained in the credential. Pyx does not independently verify the information provided by users.

## Viewing your digital identity

You can view your decentralised identifier (DID) at any time by navigating to **Settings** within the Pyx Community and scrolling down to **My DID**.

Your DID will be based on your Pyx Community username.

![The My DID section in Settings, with the identifier and a link to the DID document](img/261211dfr04.png)

## What happens behind the scenes

### Your digital identity

Your [decentralised identifier (DID)](https://www.w3.org/TR/did-core/) is your individual issuer identity. It uses the [did:web DID method](https://w3c-ccg.github.io/did-method-web/), which means that its public key is published on the web. To see it, select **View DID document** under **My DID**.

This enables others to check the signatures of credentials issued under your identity.

### Digitally signing your credentials

The UNTP Reference Implementation holds your signing key and signs credentials on your behalf. You do not need to generate, manage or handle cryptographic keys yourself.

### Credential structure and presentation

The resulting DFR is a [W3C Verifiable Credential](https://www.w3.org/TR/vc-data-model-2.0/) using the UNTP Digital Facility Record vocabulary.

The human-readable presentation of the credential is generated using a Pyx template. The credential includes a digital fingerprint of the template, enabling changes to that template to be detected.

## Managing your Digital Facility Records

To find the DFRs you have issued, navigate to **Credentials** and select **My credentials**. Select a record's name to open it. From there you can share or download it again.

![The My credentials page with one record, marked Verified and Valid](img/261211dfr05.png)

You cannot edit a DFR after you have issued it. If something has changed, complete the form again and issue a new one, then share the new link.

Please note that credentials cannot currently be revoked once issued, so the earlier DFR stays available to anyone who has its link.

For further information about supported functionality, current limitations and planned enhancements, see [Pyx Digital Facility Record (DFR) Issuer](./pyx-dfr-issuer.md).

## Need Interactive Support?

:::info Get Live Help
🚀 **Join our community chat** for real-time assistance with UNTP implementation questions!

[**💬 Chat with UNTP Experts**](https://chat.pyx.io/#narrow/stream/25-Community---UNTP-Topics) – Get help from our community of developers and Trust Architects.
:::

### Join the Discussion

Ask questions, share your experiences and provide feedback on the Pyx DFR issuer via the [Pyx Community Forum](https://forum.community.pyx.io/).
