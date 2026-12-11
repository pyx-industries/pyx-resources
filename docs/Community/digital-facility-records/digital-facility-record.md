---
sidebar_position: 1
sidebar_label: What is a Digital Facility Record?
description: Learn what a Digital Facility Record (DFR) is, how it is used and how it fits within the UN Transparency Protocol (UNTP).
keywords:
  - Digital Facility Record
  - DFR
  - UNTP
  - verifiable credentials
  - supply chain transparency
---

# Digital Facility Records (DFRs)

This Knowledge Base page explains what a Digital Facility Record (DFR) is, how it is used and how it relates to the UN Transparency Protocol (UNTP).

It is intended for Trust Architects, technical implementers and organisations exploring the use of digitally verifiable facility information to support supply chain transparency, traceability and assurance.

Want to issue a Digital Facility Record? The [Pyx DFR issuer](./pyx-dfr-issuer.md) is freely available to members of the Pyx Community.

## What is a Digital Facility Record?

A Digital Facility Record (DFR) is a digital credential issued by the owner or operator of a facility, providing a standardised way to communicate information about that facility to other participants in a supply chain.

Facilities are physical sites at which activities such as extraction, production, processing, assembly, storage, distribution or recycling take place. Examples include farms, mines, mills, refineries, factories and processing plants.

Issued as a W3C Verifiable Credential, a DFR can contain information about:

- Facility identity, location and ownership
- Operational activities and industrial processes
- Raw materials consumed and their origins
- Sustainability performance and associated metrics or credentials
- Conformity claims and supporting evidence

As facilities are typically long-lived assets, DFRs can be reissued as information changes or new performance data becomes available. UNTP gives quarterly and annual reissuing as examples, but does not require a specific schedule.

- Updated data results in a new credential rather than an amendment to the existing credential.
- The facility identifier remains unchanged.
- Each DFR has its own unique credential identifier.
- Earlier DFRs should stay available alongside the current one, so that a reader can find the record for the period they need.

## How Digital Facility Records are used

DFRs can be used to support responsible sourcing, supplier due diligence, sustainability reporting, regulatory compliance and supply chain transparency initiatives.

Issued electronically, a DFR can be made available online, shared directly via a link or discovered using a facility identifier. For example, a recipient might scan a QR code, look up a facility in an industry register or follow a facility reference contained within a Digital Product Passport.

An [Identity Resolver (IDR)](../../Development/idresolver.md) works much like a website redirect, directing the recipient to the DFR and other relevant online resources, such as conformity credentials, subject to any access restrictions.

A facility may have multiple identifiers assigned to it by different registries, authorities or industry bodies. Using identity resolution, the issuer can establish links so that recipients can access the same DFR using any of these identifiers.

Recipients can verify the authenticity and integrity of the credential, read the facility information or consume the machine-readable data within their own business systems.

Rather than providing the same facility information separately to multiple customers, a facility operator can issue a DFR that serves multiple organisations, irrespective of the technology platforms they use. Recipients can also share the credential further along the supply chain.

### Example Use Cases

- A mining company providing downstream buyers with information about a mine, its operations and environmental performance.
- A textile mill sharing information about its manufacturing processes, material consumption, water usage and emissions with clothing brands.
- An electronics manufacturer making facility information and supporting conformity credentials available to customers undertaking supply chain due diligence.
- A food processor making information about its processing facilities and associated certifications available to retailers and distributors.

## How Digital Facility Records fit within the UN Transparency Protocol (UNTP)

The DFR is one of the core credential types defined within the [UN Transparency Protocol (UNTP)](https://untp.unece.org/docs/about/).

Within a UNTP-aligned architecture, DFRs provide information at the facility level. They can be issued as standalone credentials and also complement other credential types:

- **Digital Product Passports (DPPs)** can reference the facilities involved in the production of a product.
- **Digital Conformity Credentials (DCCs)** can provide independent assurance of claims made about a facility.
- **Digital Traceability Events (DTEs)** can identify facilities involved in the movement or transformation of products and materials.

DFRs can be used independently of Digital Product Passports. In some value chains, facility-level information may be sufficient to meet buyers' due diligence information requirements.

Organisations do not need to have comprehensive sustainability or material consumption datasets to begin issuing DFRs. The UNTP specification accommodates different levels of data availability.

The core UNTP DFR can also be extended to address industry-specific information requirements. An early draft example is the [Digital Electronic Facility Record (DEFR)](https://docs.rbtp.pyx.io/docs/specification/digital-facility-record/) in the Responsible Business Transparency Protocol (RBTP), for facilities producing electronic goods.

For the full technical specification, data model and sample credentials, see the [UNTP Digital Facility Record specification](https://untp.unece.org/docs/0.7.0/specification/DigitalFacilityRecord/).

## Getting started with Digital Facility Records

Trust Architects and organisations looking to explore how interoperable credentials work can begin issuing sample Digital Facility Records using the free Pyx DFR issuer, without having to deploy their own credential issuing infrastructure.

In making tools such as the DFR issuer freely available to its community, Pyx aims to lower barriers to UNTP adoption and accelerate time to value for Trust Architects.

👉 **[Learn more about the Pyx Digital Facility Record issuer](./pyx-dfr-issuer.md)**

👉 **[Issue your first Digital Facility Record](./issue-your-first-dfr.md)**

## Need Interactive Support?

:::info Get Live Help
🚀 **Join our community chat** for real-time assistance with UNTP implementation questions!

[**💬 Chat with UNTP Experts**](https://chat.pyx.io/#narrow/stream/25-Community---UNTP-Topics) – Get help from our community of developers and Trust Architects.
:::

### Join the Discussion

Connect with other Trust Architects, ask questions, share your experiences and participate in discussions about Digital Facility Records and UNTP implementation.

👉 [Visit the Pyx Community Forum](https://forum.community.pyx.io/)
