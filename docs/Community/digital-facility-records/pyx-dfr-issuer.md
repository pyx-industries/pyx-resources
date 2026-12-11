---
sidebar_position: 2
sidebar_label: Pyx DFR Issuer
description: Explore the free Pyx Digital Facility Record (DFR) issuer, its capabilities, use cases and supported UNTP standards.
keywords:
  - Pyx DFR Issuer
  - Digital Facility Record
  - DFR
  - UNTP
  - verifiable credentials
  - credential issuance
  - supply chain transparency
---

# Pyx Digital Facility Record (DFR) Issuer

This Knowledge Base article explains what the Pyx Digital Facility Record (DFR) issuer provides, its potential applications and the standards it supports.

It is intended for Trust Architects, technical implementers and organisations looking to explore interoperable credential issuance in accordance with the UN Transparency Protocol (UNTP).

The Pyx DFR issuer is an open-source tool, freely available for training, educational and planning purposes to members of the Pyx Community, which is free to join.

👉 [Access the Pyx DFR issuer](https://community.pyx.io/)

👉 **[Issue your first Digital Facility Record](./issue-your-first-dfr.md)**

## What is a Digital Facility Record?

A Digital Facility Record (DFR) is a digital credential issued by the owner or operator of a facility, providing a standardised, interoperable way to communicate information about that facility to supply chain participants, regulators and other stakeholders. In other words, **it's a digital record that allows a business to share information about one of its facilities in a format that different organisations and technology systems can understand and use.**

DFRs are one of the core credential types defined within the [UN Transparency Protocol (UNTP)](https://untp.unece.org/docs/about/) and can be used to support responsible sourcing, supplier due diligence, sustainability reporting, regulatory compliance and supply chain transparency initiatives.

👉 **[Learn more about Digital Facility Records, how they are used and how they fit within the UNTP](./digital-facility-record.md)**

## What the Pyx Digital Facility Record Issuer Does

The Pyx DFR issuer is a tool that members of the Pyx Community can use to create, share and verify sample Digital Facility Records without having to deploy their own credential issuing infrastructure.

The tool provides a practical starting point for Trust Architects and organisations looking to explore how interoperable credentials work and begin issuing them in accordance with the UNTP specification.

### Training, educational and planning purposes

DFRs issued using the free Pyx Community tool are sample credentials intended for education, experimentation, planning, prototyping and demonstrations, rather than production use. Each DFR carries a notice saying so. Pyx does not independently verify the facility information provided by users.

Sample credentials can be shared with colleagues, customers, members of industry associations and other stakeholders to demonstrate how interoperable facility information sharing could work in practice.

### The Pyx DFR issuer:

- Provides a simple web-based form for entering a facility's details, such as its name, country, address and what it does.
- Lets you add more if you have it: a description, a map location, where your raw materials come from and links to certificates.
- Creates a [decentralised identifier (DID)](https://www.w3.org/TR/did-core/) for the user the first time they open the form.
- Generates a Digital Facility Record in accordance with the [UNTP Digital Facility Record specification](https://untp.unece.org/docs/0.7.0/specification/DigitalFacilityRecord/).
- Digitally signs the credential on the user's behalf.
- Presents the resulting credential on a publicly accessible, human-readable web page.
- Provides a link and QR code that can be used to share the credential, and a download of the credential itself.
- Enables recipients to verify the digital signature.

### Example Use Cases

- Learning how Digital Facility Records are structured, issued, shared and verified.
- Exploring how facility information can be exchanged using interoperable credentials.
- Demonstrating credential issuance to colleagues, customers and other stakeholders, for example in preparation for or during a UNTP Community Activation Program (CAP).
- Evaluating how DFRs could address existing supply chain information-sharing requirements.
- Developing and demonstrating concepts as part of an emerging supply chain transparency initiative.
- Gathering stakeholder feedback and identifying information and implementation requirements.
- Supporting early-stage design and proof-of-concept activities for UNTP-aligned implementations.

**Industry Association Example:** An industry association exploring the introduction of Digital Facility Records as a member service could create sample credentials using the free Pyx DFR issuer. The association could then demonstrate what a DFR looks like, how it can be shared and verified, and how it might be used by members and their supply chain partners.

This provides a basis for engaging members, gathering feedback and assessing the potential value of an initiative before committing to an implementation.

## How to get started

With a free Pyx Community account, you can issue a signed, verifiable sample Digital Facility Record by filling in one form. The required details are a name for the record, and the facility's name, country, address and function, such as Agriculture or Manufacturing. Everything else is optional.

Pyx signs the credential on your behalf and provides a link and QR code that you can share with others.

👉 **[Issue your first Digital Facility Record](./issue-your-first-dfr.md)**

## Current limitations

The initial release of the Pyx DFR issuer provides a simple introduction to interoperable credential issuance. Its functionality will expand over time.

Current limitations include:

- **Training, educational and planning purposes only:** Every credential carries a notice that it is for training and educational use and not for production.
- **Part of the specification only:** The form covers the basics, raw materials and links to certificates. It does not yet cover other parts of the UNTP specification, such as ownership, water use or emissions.
- **No editing or revocation:** A credential cannot currently be changed or revoked once it has been issued. You can issue a new one instead.
- **A new facility identifier each time:** Each DFR you issue gets its own facility identifier, even if it is for the same facility.
- **No Identity Resolver integration:** Facility records cannot yet be discovered through the [Pyx Identity Resolver (IDR)](../../Development/idresolver.md). Records can be accessed using their direct link or QR code.
- **No key export:** Your signing key remains with Pyx and cannot currently be exported.

## Future Capabilities: From Sample Credentials to Production Use

The Pyx DFR issuer draws on Pyx's extensive experience accelerating UNTP adoption globally, its contributions to the development of the UNTP specification, reference architecture and Reference Implementation, and its practical experience designing and implementing Trust Architectures across industries and value chains.

In making tools such as the DFR issuer freely available to its community, Pyx aims to lower practical and perceived barriers to UNTP adoption and accelerate time to value for Trust Architects.

The DFR issuer is the first credential issuing tool in a growing suite of community capabilities designed to help Trust Architects move from awareness to activation, enabling them to explore, demonstrate and prototype solutions before committing to an implementation. Pyx plans to progressively expand the suite of tools available through the Pyx Community to support Trust Architects in exploring, developing and implementing interoperable supply chain solutions.

**Planned enhancements to the DFR issuer include:**

- **Identity Resolver integration:** Enabling recipients to access a DFR using an associated facility identifier.
- **Additional facility information:** Supporting a broader range of information defined within the UNTP Digital Facility Record specification.

Pyx's intention is to provide a straightforward pathway from prototyping and demonstration using the free community tools to production use, enabling Trust Architects to build on the preparatory work they have already undertaken.

Of course, organisations also have the option of deploying their own credential issuing infrastructure.

## Standards compliance

The Pyx DFR issuer leverages open standards to support the issuance of interoperable, digitally verifiable credentials.

- [UNTP Digital Facility Record specification](https://untp.unece.org/docs/0.7.0/specification/DigitalFacilityRecord/) (v0.7.0) – Defines the structure, data model and vocabulary used to communicate facility-level information.
- [W3C Verifiable Credentials (VC) Data Model](https://www.w3.org/TR/vc-data-model-2.0/) (v2.0) – Provides a standard data model for issuing and exchanging digitally verifiable credentials.
- [Securing Verifiable Credentials using JOSE and COSE](https://www.w3.org/TR/vc-jose-cose/) – Defines how the credential is signed. The DFR is signed as a JSON Web Token (JWT), using an Ed25519 key.
- [W3C Decentralised Identifiers (DIDs)](https://www.w3.org/TR/did-core/) – Provides a standard for decentralised digital identifiers.
- [did:web DID method](https://w3c-ccg.github.io/did-method-web/) – Enables decentralised identifiers and their associated public keys to be published using web domains.

Pyx intends to upgrade the DFR issuer to support version 1.0 of the UNTP as it becomes available.

## Open source

The code that issues DFRs is open source, under the [Apache License 2.0](https://github.com/pyx-industries/pyx-toolkit/blob/main/LICENSE). You can find it in the [pyx-toolkit repository](https://github.com/pyx-industries/pyx-toolkit). The Pyx Community site itself is not part of that repository.

The issuer uses the open-source [UNTP Reference Implementation](https://github.com/uncefact/tests-untp), which holds the signing keys and signs the credentials.

If you would like to run the issuer yourself, start with the [self-hosting guide](https://github.com/pyx-industries/pyx-toolkit/tree/main/docs/eject) in the repository. The guide is still being written.

## Need Interactive Support?

:::info Get Live Help
🚀 **Join our community chat** for real-time assistance with UNTP implementation questions!

[**💬 Chat with UNTP Experts**](https://chat.pyx.io/#narrow/stream/25-Community---UNTP-Topics) – Get help from our community of developers and Trust Architects.
:::

### Join the Discussion

Connect with other Trust Architects, ask questions, share your experiences and participate in discussions about Digital Facility Records and UNTP implementation.

👉 [Visit the Pyx Community Forum](https://forum.community.pyx.io/)
