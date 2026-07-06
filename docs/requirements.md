# Requirements — Insurance Policy Manager (POC)

A minimal API for managing insurance policies: create a policy application,
list policies, approve/reject a policy, and report service health.

## FR-1: Create Policy Application

- `POST /policies` accepts a JSON body: `{ "policyholderName": string, "policyType": string, "coverageAmount": number }`.
- `policyholderName` is required, 1–100 characters.
- `policyType` is required and must be one of: `"auto"`, `"home"`, `"life"`, `"health"`.
- `coverageAmount` is required, a positive number, minimum 1,000 and maximum 5,000,000.
- On success, returns `201` with the created policy: `id`, `policyholderName`, `policyType`,
  `coverageAmount`, `status` (defaults to `"pending"`), `createdAt`.
- On validation failure, returns `400` with an error message identifying the invalid field.

## FR-2: List Policies

- `GET /policies` returns all policies, newest-first (most recently created first).
- Each item includes `id`, `policyholderName`, `policyType`, `coverageAmount`, `status`, `createdAt`.

## FR-3: Approve or Reject a Policy

- `POST /policies/:id/approve` transitions a policy from `"pending"` to `"approved"`.
- `POST /policies/:id/reject` transitions a policy from `"pending"` to `"rejected"`.
- Both return `200` with the updated policy on success.
- Returns `404` if the policy id does not exist.
- Returns `409` if the policy is not currently `"pending"` (already approved/rejected).

## FR-4: Health Check

- `GET /health` returns `200` with `{ "status": "ok" }` once the service is ready to accept traffic.
