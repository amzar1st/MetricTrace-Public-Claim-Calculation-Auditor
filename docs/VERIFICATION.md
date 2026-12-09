# Verification evidence

All checks are dated 2026-12-09. Machine-readable evidence is checked in beside this file.

## Automated checks

- 22 direct contract tests passed using genlayer-test 0.30.2, pytest 9.2.0 and GenVM v0.6.0-rc19. Web and LLM I/O are mocked; these tests execute the actual contract Python and storage, not multi-validator consensus.
- 7 JavaScript tests passed: percentage precision, URL validation, pending-to-success progression, accepted execution rollback, resumable timeout, network failure, and finalized majority disagreement.
- Vite production build passed. Its bundle-size advisory is informational; the app loads the GenLayer SDK for the optional browser signer.
- Initial AST safety lint passed 3 checks. SDK semantic lint could not load the v0.6.0-rc19 bundle through that linter's downloader. That check is not claimed passed; the pinned SDK loaded through the direct runner and Studio schema extraction/deployment.

## Browser and integration checks

- Public website opened and contract RPC connectivity verified.
- Example filling, Studio calldata preparation, record loading, shareable record navigation and linked challenge preparation verified in the browser.
- The website-prepared challenge was sent with Studio's built-in account, and its hash was tracked in the website through the pending lifecycle.
- Optional in-memory account generation and Studio faucet funding verified. Direct website write verification is documented separately when complete.
- Deployment and Studio writes use Normal (Full Consensus), never leader-only.

## Historical release 1.0.0

Contract `0x292fffc7E4880f272D95Dba184D0BfE00021ddC6` is retained, not silently upgraded. Its source and record/receipt snapshots remain under legacy files.

The original Census audit finalized with majority agreement and produced SUPPORTED. An exaggerated 10.0% growth claim produced CALCULATION_MISMATCH. An unrelated example.com report produced INSUFFICIENT_EVIDENCE. A linked challenge produced INSUFFICIENT_EVIDENCE because a model stripped commas and failed the initial exact-literal guard; it preserved its parent record.

Two definition-conflict attempts ended in validator disagreement. One later showed FINALIZED and FINISHED_WITH_RETURN despite majority disagreement, and did not store an audit. This drove the frontend consensus-result regression fix. It must never be reported as an accepted audit. Release 1.1.0 canonicalizes irrelevant fields and compares decisions by their relevant branch; its source-token grounding tolerates decimal grouping differences only when exact numeric values match.

See `CHANGELOG.md`, `legacy-live-evidence.json` and `legacy-records/` for these observations. The current contract is identified by `public/deployment.json`; `live-evidence.json` identifies its verified live results. A finalized transaction alone does not prove an accepted outcome.
