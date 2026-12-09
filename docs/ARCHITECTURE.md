# Architecture

The static Vite frontend uses GenLayerJS 2.2.0 to read contract state, fund an optional disposable local test account, estimate fees, submit writes and inspect transaction state. Studio wallet signing is the default explicit handoff: browser origins cannot share Studio's local wallet. The UI produces complete calldata and tracks the hash after signing. No backend custodian or secret is deployed.

The single Python Intelligent Contract owns all authoritative audit logic. Requests declare the claim, operation, claimed basis points, display precision and definitions. A random 128-bit audit key prevents accidental duplicate requests and maps each transaction to its own record instead of guessing the latest ID.

Within one comparative equivalence block each validator fetches the source text and asks an LLM for grounded operands and definition checks. The equivalence principle requires agreement on all decision-relevant fields and supporting evidence, not identical prose. Outside that block, deterministic code validates schema, exact passages, numeric token boundaries and fixed-point values. No LLM-provided arithmetic is trusted.

A stored record includes the original request, submitter, transaction-context time, evidence passages, operands, outcome, rational calculation, bounded source length, and fetched-text SHA-256. Every write appends one record. A challenge references a parent and preserves claim, kind, percentage, precision and definitions; it may supply a different source and review reason. Parent records never change.

Frontend lifecycle: prepare / estimate, submit, persist hash, poll, verify majority agreement, accepted consensus outcome AND `FINISHED_WITH_RETURN`, confirm target contract, load by audit key. A timeout or network fault after submission leaves tracking resumable. Terminal failed execution never yields a success message. An accepted result is not presented as final fee settlement; the explorer shows finality.
