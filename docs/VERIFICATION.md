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


## Current release 1.1.0

- Public URL: https://metrictrace.wirymink515.chatgpt.site
- Contract: `0x109Bae651bFC187213ACF048a6024e81AB286764`, Studionet chain 61999.
- Deployment `0xdd1350a74d9e06d1ad562d0ae8e41ad33f3092a74120679239130f478f8e3bc4`: FINALIZED, MAJORITY_AGREE, FINISHED_WITH_RETURN.
- Deployed source verified byte-for-byte against `contracts/metric_trace.py`.
- Record 1: SUPPORTED, Census real median household income growth, Studio built-in signer. Transaction `0xa4e211d025f8d62b806bd3b6c3c7d290a7b91ba44a3195fd8ecf014949bc902b`.
- Record 2: DEFINITION_MISMATCH, a claim incorrectly labels the report’s median statistic as its arithmetic mean. Transaction `0x93684bddeb5a6d1f7517286543afb082b69b8596b47df2c3d92789a37faa3fb9`.
- Record 3: INSUFFICIENT_EVIDENCE, example.com contains no relevant income operands. Submitted directly from the public website by a disposable browser signer. Transaction `0x7b0e3ae94cb8dba5702119de2af4b35fadc614298ccf925d0f553ac8120ef172`.
- The current release’s 10.0% arithmetic-mismatch attempt ended in majority disagreement and produced no record. It is a failed consensus test, not an accepted CALCULATION_MISMATCH finding. The arithmetic mismatch branch passed direct tests and an earlier 1.0.0 full-consensus run. Likewise, an absent-period test did not reach agreement. The UI now checks consensus outcome, rather than inferring success from finality and normal execution alone.
- GitHub Actions run 48278762456 passed on implementation commit `86780d91f20c2c73d1cd130f63301470b67e866c`: frontend tests, production build and all 22 contract tests.
- Final user-interface inspection verified current contract links, live record display and preserved percentage precision (4.0%).

These results establish a functional, tested development-network MVP. They do not certify model agreement for every future claim. Studionet may reset, and semantic ambiguity can end in undetermined consensus. No Project Explorer submission or award is claimed.

- Final current-release challenge transaction `0x5fe28d1f1c54561547213da26ff3bc8315f2284c37273dc413eae2e20ff2ced1` finalized with majority agreement and successful execution. Record 4 links to parent 1 and leaves that record unchanged. The public website displayed the accepted challenge and its evidence.
- The browser tracker was tested against the finalized majority-disagreement transaction and correctly displayed a failure, not a successful audit.
- The public Explorer transaction URL was opened and verified at https://explorer-studio.genlayer.com/tx/0x5fe28d1f1c54561547213da26ff3bc8315f2284c37273dc413eae2e20ff2ced1 .
