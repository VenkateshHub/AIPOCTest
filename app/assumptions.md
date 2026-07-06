# Assumptions — Insurance Policy Manager POC

Gaps in `docs/requirements.md` filled in during scaffolding:

- **Persistence**: no storage requirement was specified, so policies are held in an
  in-memory array. Data resets on process restart. Swap for a real DB when a
  persistence requirement is added.
- **Auth**: no authentication/authorization was specified, so all endpoints are
  open/unauthenticated. This is a POC assumption only — do not deploy as-is.
- **ID scheme**: sequential integers starting at 1, assigned at creation time.
- **List ordering**: "newest-first" is implemented as reverse insertion order
  (equivalent to reverse-chronological `createdAt` since IDs/timestamps are
  assigned monotonically).
- **coverageAmount type**: any finite JSON number (integer or decimal) is accepted;
  `NaN`/`Infinity`/strings are rejected as validation errors, not server errors.
- **policyType matching**: exact, case-sensitive match against the four listed
  values (`auto`, `home`, `life`, `health`); no case-insensitive normalization.
- **No premium/payment fields**: the requirements doc doesn't mention premium
  calculation, billing, or payment — out of scope, not implemented.
- **No update/delete of policies**: only create, list, approve, and reject are
  specified; no edit or delete endpoint was added.
- **No pagination**: `GET /policies` returns the full list — acceptable at POC
  scale, would need pagination for production data volumes.
