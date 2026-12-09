# Release history

## 1.1.0

Live testing of 1.0.0 exposed decision-irrelevant differences that can prevent validator agreement on definition conflicts. The new extraction step canonicalizes unused operand fields, and the equivalence principle compares only fields relevant to the finding. The evidence prompt distinguishes a documented conflicting definition from missing information.

Source-grounding accepts comma formatting differences only when a complete decimal token in an exact quotation has precisely the same fixed-point value. It still rejects invented values, partial numbers, malformed grouping, exponent notation and ambiguous units. This avoids downgrading a valid extraction merely because the model returned `80610` for quoted `80,610`.

The frontend additionally checks majority agreement and accepted lifecycle outcome. Studio can finalize a transaction with majority disagreement and `FINISHED_WITH_RETURN`; finalization and the SDK helper alone do not prove an audit was accepted. The tracker also waits for the request's stored record, retains pending hashes, reduces polling frequency, and preserves the claim's displayed decimal precision.

## 1.0.0

Initial deployment: `0x292fffc7E4880f272D95Dba184D0BfE00021ddC6`. Retained as historical evidence. Source is archived in `metric_trace-v1.0.0.py`; its records are documented in `record-*.json` and the original evidence bundle. The website's deployment configuration identifies the current release.
