# LM-PRD-004C SHOP integration

Backend dependency: APP PR #10, pending latest CI and merge. Do not enable real transactions. Formal STG synthetic data only.

- Recognize explicit server mode PILOT/FORMAL; missing or unknown mode fails closed for live checkout. Demo remains offline. Legacy pilot compatibility must be verified against paired APP.
- Formal checkout remains gated until approved payment, shipping, privacy and return policies are available; no invented bank details. Stock-only payload and server-side rejection of preorder.
- Pending retries must be bound to the original mode; never replay pilot payload into formal mode or vice versa. Preserve original idempotency key within mode; fail closed for unknown legacy pending records until reconciled.
- Receipt and order progress distinguish TEST_ONLY and UNPAID; no simulated payment shown as real payment. Do not expose customer data in public progress.
- Test disabled/unknown mode, pilot/demo regression, formal synthetic checkout, retry isolation, mobile UI and paired CI. No production activation.

Initial change: receipt wording only. Remaining bag/policy/retry and progress integration pending backend contract review. No acceptance claimed.
