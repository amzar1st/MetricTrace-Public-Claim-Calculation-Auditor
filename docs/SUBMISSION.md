# Project Explorer draft

**Project name:** MetricTrace

**One-liner:** Audit public percentage claims against cited reports using validator-reviewed evidence and exact arithmetic.

**Suggested topics:** Data verification; public accountability. Select the closest available primary tag in the live form; the tag taxonomy has not been verified.

**Description:** MetricTrace addresses a common trust gap: a headline can cite genuine data while changing its period, population, denominator or definition. Users submit a percentage or growth claim and a public HTML report. The Intelligent Contract fetches the report through GenVM; independent validators assess definitions and extract comparable operands with exact source quotations. Deterministic integer code reconstructs the calculation and applies the claim's stated rounding precision. Public records contain the original claim, operands, calculation, quotations, source fingerprint and a shareable identifier. Anyone can submit a linked challenge while preserving the original evidence. The frontend reads the deployed contract and supports Studio built-in wallet signing, transaction tracking, evidence export, and optional disposable browser test accounts. Outcomes are SUPPORTED, DEFINITION_MISMATCH, CALCULATION_MISMATCH or INSUFFICIENT_EVIDENCE.

**Live website:** https://metrictrace.wirymink515.chatgpt.site

**Read-only evidence demo:** https://metrictrace.wirymink515.chatgpt.site/#record=1

**Repository:** https://github.com/amzar1st/MetricTrace-Public-Claim-Calculation-Auditor

**Contract evidence:** https://explorer-studio.genlayer.com/address/0x109Bae651bFC187213ACF048a6024e81AB286764

**Deployment:** https://explorer-studio.genlayer.com/transactions/0xdd1350a74d9e06d1ad562d0ae8e41ad33f3092a74120679239130f478f8e3bc4

**Live audit:** See `live-evidence.json` for current-release transactions and record URLs.

**Demo steps:** Load Census example; prepare Studio transaction; paste request_json into audit and send with the built-in account; track the hash in the app; inspect exact numbers and quotations; challenge record 1; compare linked records. For a quick read-only review, open record 1.

**Maturity:** Functional Studionet MVP. This is a hosted development network, not a persistent production chain. Results assess source support, not independent measurement truth. The first 40,000 source characters are considered; full-report archival, broader adapters and production fee profiles remain future work. See VERIFICATION.md for observed tests and limitations.

**Logo:** `public/logo.svg` is the vector source. A 512×512 PNG is provided at `public/metrictrace-logo-512.png` for upload.

**Official references checked:**
- https://docs.genlayer.com/developers/networks
- https://docs.genlayer.com/api-references/genlayer-js/contracts
- https://docs.genlayer.com/developers/decentralized-applications/writing-data
- https://docs.genlayer.com/api-references/genlayer-test

This draft has not been submitted to Project Explorer. No award, eligibility or points are guaranteed.
