# MetricTrace — Public Claim Calculation Auditor

MetricTrace checks whether a headline percentage or growth claim follows from its cited public report. Real data can still be misused through a different population, period, denominator or definition. The app produces a public, challengeable evidence record instead of an unsupported AI verdict.

## Live development deployment

- Network: **GenLayer Studionet**, chain **61999**
- Contract: [`0x109Bae651bFC187213ACF048a6024e81AB286764`](https://explorer-studio.genlayer.com/address/0x109Bae651bFC187213ACF048a6024e81AB286764)
- [Deployment transaction](https://explorer-studio.genlayer.com/tx/0xdd1350a74d9e06d1ad562d0ae8e41ad33f3092a74120679239130f478f8e3bc4)
- Release **1.1.0** deployment was verified finalized with majority agreement and `FINISHED_WITH_RETURN`, and its source matches byte for byte.
- The earlier 1.0.0 source and audit history remain available in the legacy evidence files.
- Website: https://metrictrace.wirymink515.chatgpt.site
- [Open a real evidence record](https://metrictrace.wirymink515.chatgpt.site/#record=1).
- Publication and live-path checks are tracked in [verification](docs/VERIFICATION.md).

Studionet is a development environment and can reset. This is not a production-chain deployment.

## Use it

1. Open the website and choose **Load Census example**, or enter your own claim and a supported public HTTPS HTML report.
2. Specify the percentage exactly as published (e.g. `4.0`), period, population and metric/units/denominator.
3. **Prepare Studio transaction** creates the complete request. Open the contract in Studio, select `audit`, paste the JSON in `request_json`, and send with Studio's built-in account. Full consensus is required.
4. Paste the transaction hash into MetricTrace's tracker. Pending is distinct from successful execution. Finalization alone is also insufficient: validators must have agreed and the stored audit must be visible. A timeout retains the hash; resume tracking rather than submitting again.
5. Inspect quotations, operands, exact calculation, source fingerprint and challenge links in **Evidence records**. Export JSON or copy a record link.
6. **Challenge this finding** preserves the original claim/definitions and creates another linked audit with a reason and, optionally, an alternative supported source. It never deletes the earlier record.

The optional **Use browser test account** creates and funds a disposable in-memory signer using GenLayerJS and the Studio faucet, allowing direct website transactions without MetaMask. This is a separate account, not automatic access to Studio's wallet. No private keys are exported, embedded in the application, stored on a server, or persisted across reloads. The preferred Studio handoff avoids cross-origin wallet assumptions.

## Why GenLayer is necessary

The contract itself fetches the report with GenVM web rendering. Independent validators interpret source meaning and agree through a comparative equivalence principle. They must agree on evidence completeness, definition match, numeric operands, units, period, population and denominator. Wording can differ. Arithmetic is performed deterministically after consensus; the model does not calculate or assign the numeric verdict.

The contract verifies exact quote membership in fetched text and complete numeric tokens inside operand quotes. Comma grouping differences are accepted only when the exact fixed-point values match. Irrelevant operands are emptied before validator comparison on incomplete or definition-conflict paths. Operands are signed decimal strings with at most six places, converted to integer millionths. Ratios use integer cross multiplication. `PERCENTAGE = a / b × 100`; `GROWTH = (a − b) / b × 100`. Baselines must be positive, quantities nonnegative, and growth can be negative. A claim is supported within half a displayed last digit (e.g. ±0.05 percentage points for `4.0%`). Calculated display values round to basis points; support uses the unrounded exact ratio.

| Outcome | Meaning |
|---|---|
| `SUPPORTED` | Source-grounded comparable quantities reconstruct the claimed percentage within stated precision. |
| `DEFINITION_MISMATCH` | A verbatim passage documents a period/population/metric/unit/denominator conflict. |
| `CALCULATION_MISMATCH` | Comparable grounded operands disagree numerically with the claim. |
| `INSUFFICIENT_EVIDENCE` | Required context or operands are missing, ambiguous or fail validation. |

Public report roots: Census, BLS, ONS, World Bank, European Commission and WHO. Example.com is allowed solely for missing-evidence demonstrations. URLs reject credentials, ports, HTTP and fragments; DNS and redirect isolation is also the GenVM service's responsibility.

## API

- `audit(request_json: str) -> None`: validate input, fetch, extract via consensus, calculate, append.
- `get_count() -> int`: public record count.
- `get_record(record_id: str) -> str`: JSON evidence record.
- `get_record_id(audit_key: str) -> str`: retrieve this specific request's ID, safe under concurrent submissions.

See [request example](docs/request-example.json), [architecture](docs/ARCHITECTURE.md), [verification](docs/VERIFICATION.md), and [submission draft](docs/SUBMISSION.md).

## Reproduce

Node 22+ and Python 3.12+:

```sh
npm ci
npm test
npm run build
npm run dev
python -m venv .venv
.venv/bin/pip install -r requirements.txt
GENVM_VERSION=v0.6.0-rc19 .venv/bin/pytest -q tests/test_contract.py
```

The direct test runner downloads the pinned official GenVM runner bundle on first execution. Tests mock web/LLM I/O and exercise the real contract Python and storage. They do not prove model correctness or multi-validator agreement; the live evidence documents actual consensus runs. The mock JSON is double encoded to match the pinned runner's text wire format and gltest's intermediate auto-decoding.

CI builds the frontend, runs JS lifecycle/validation tests and Python contract tests. The SDK is locked in `package-lock.json`; the GenVM runner hash is pinned in the first two lines of the contract. Deploy from Studio by uploading `contracts/metric_trace.py` and using its built-in funded test account. Read [deployment](docs/DEPLOYMENT.md) before any redeployment.

## Boundaries and security

- The result assesses support from a cited source, not the independent truth of its measurements or causality.
- AI semantic interpretation remains fallible. Source text and user claims are explicitly untrusted prompt data; exact quotation checks and validator review reduce, but do not eliminate, prompt-injection risk.
- The first 40,000 characters are audited. A hash and exact excerpts are stored; the complete report is not archived. Content can change between validators or observations.
- Failed fetching, invalid JSON or consensus errors may fail the transaction. The UI must show failure or pending, never fabricate an evidence record.
- Challenges are additional audits, not protocol appeals, automatic reversals or payout mechanisms. No escrow and no real-fund transfers are implemented.
- Public submissions are permissionless and visible. Do not submit confidential data. Records cannot be deleted through this contract.
- The browser-only MVP simulates direct writes for fee estimation. This can perform extra model work; fixed measured profiles/Transaction Kit are a future production optimization.
- No social post has been published and no Project Explorer contribution has been submitted automatically.

## Continued development

Immutable full-report snapshots; broader source adapters; table-aware provenance; measured production fee profiles; explicit semantic validator rules per dataset; protocol appeal UX; archived evidence bundles; migration to a persistent public GenLayer testnet once its qualified node endpoint is available.

MIT licensed. See [LICENSE](LICENSE).

## Review evidence

GitHub CI passed on implementation commit `86780d91f20c2c73d1cd130f63301470b67e866c`. The public website and source are complete for a Studionet MVP. See [submission details](docs/SUBMISSION.md), [verified live results and limitations](docs/VERIFICATION.md), and [the 512px submission logo](public/metrictrace-logo-512.png). Current accepted records demonstrate support, a definition conflict, and missing evidence; the current arithmetic-mismatch consensus attempt was undetermined.
