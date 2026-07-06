# Test Run Report — Insurance Policy Manager POC

- Target: `http://localhost:3210` (app spawned locally by the suite, gated on `/health`)
- Suite: `qa/e2e/policies.e2e.test.js` (node:test + fetch substitution for Playwright .NET — no `dotnet` toolchain available)
- Result: **14/14 pass**

| Case | Story | Result |
|---|---|---|
| C76 | SCRUM-16 | ✅ pass |
| C71 | SCRUM-14 | ✅ pass |
| C63 | SCRUM-13 | ✅ pass |
| C64 | SCRUM-13 | ✅ pass |
| C65 | SCRUM-13 | ✅ pass |
| C66 | SCRUM-13 | ✅ pass |
| C67 | SCRUM-13 | ✅ pass |
| C68 | SCRUM-13 | ✅ pass |
| C69 | SCRUM-13 | ✅ pass |
| C70 | SCRUM-14 | ✅ pass |
| C72 | SCRUM-15 | ✅ pass |
| C73 | SCRUM-15 | ✅ pass |
| C74 | SCRUM-15 | ✅ pass |
| C75 | SCRUM-15 | ✅ pass |

No failures — no bugs filed in TestRail.

Note: an initial local run showed a false failure on C71 (list-empty-state) caused by a
stray `node app/server.js` process left over from manual smoke-testing, still bound to
port 3210 with stale data from a prior curl session. Killed the stray process and
re-ran; all 14 cases passed cleanly on the second run (raw output in `run-output.txt`).
