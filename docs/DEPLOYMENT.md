# Deployment runbook

Use the existing verified deployment in `public/deployment.json`; do not redeploy unchanged code.

1. Verify `eth_chainId` equals 61999 at `https://studio.genlayer.com/api` and inspect `sim_getFeeConfig`. The current live Studio exposes v0.123 fees.
2. Upload `contracts/metric_trace.py` to Studio. It has no constructor arguments. Use **Normal (Full Consensus)** and Studio's built-in account/faucet. Do not export its private key.
3. Deploy once. Record the returned address and transaction ID. Wait for finalization and check `FINISHED_WITH_RETURN`, then `get_count` and byte-for-byte `getContractCode` agreement.
4. Update `public/deployment.json` only after verification. Rebuild the website. Archive the source hash and receipts in documentation.
5. For direct website writes, GenLayerJS `estimateTransactionFeesForWrite` supplies the concrete `distribution` and `feeValue`. No blind fee constants. Account funding is test GEN through Studio's faucet.
6. Verify a normal audit, arithmetic disagreement, documented definition conflict, missing evidence, linked challenge, and failed write. Never classify `ACCEPTED` alone as successful execution.

Studionet and Studio development preview are distinct. Do not relabel a chain definition or reuse deployment addresses across networks. Current official network and SDK documentation is linked in the submission draft.
