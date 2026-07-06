# Requirements Traceability — Insurance Policy Manager POC

| Requirement | Description | Implementing code |
|---|---|---|
| FR-1 | Create policy application (`POST /policies`, validation) | `app/server.js` — `validatePolicyInput`, `POST /policies` handler |
| FR-2 | List policies newest-first (`GET /policies`) | `app/server.js` — `GET /policies` handler |
| FR-3 | Approve/reject policy (`POST /policies/:id/approve`, `POST /policies/:id/reject`) | `app/server.js` — `transitionPolicy`, `/policies/:id/(approve|reject)` handler |
| FR-4 | Health check (`GET /health`) | `app/server.js` — `GET /health` handler |
