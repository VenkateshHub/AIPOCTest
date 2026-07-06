# AIPOCTest — Insurance Policy Manager (QA Pipeline POC)

A small insurance policy API, built and QA-tested end to end by an agentic pipeline:
requirements doc → app → Jira stories → TestRail test cases → automation scripts →
test data → test run.

## What's here

- [`docs/requirements.md`](docs/requirements.md) — input requirements (FR-1..FR-4)
- [`app/`](app/) — the app (`server.js`, zero-dependency Node.js), `assumptions.md`, `requirements-traceability.md`
- [`qa/stories/stories.md`](qa/stories/stories.md) — Jira stories with Gherkin AC (pushed to Jira project `SCRUM`: SCRUM-13..16)
- [`qa/test-cases/test-cases.json`](qa/test-cases/test-cases.json) — 14 test cases (pushed to TestRail project 2, section "Insurance Policy Manager": C63..C76)
- [`qa/e2e/policies.e2e.test.js`](qa/e2e/policies.e2e.test.js) — automated suite, tagged `@TestRail-C## @SCRUM-##`
- [`qa/test-data/fixtures.json`](qa/test-data/fixtures.json) — named test data fixtures
- [`qa/reports/`](qa/reports/) — test run report (14/14 pass)
- [`sdlc-manifest.md`](sdlc-manifest.md) — pipeline state/traceability log

## Run it

```bash
node app/server.js          # listens on :3210 (override with PORT=)

curl http://localhost:3210/health
curl -X POST http://localhost:3210/policies -d '{"policyholderName":"Jane Doe","policyType":"auto","coverageAmount":25000}'
curl http://localhost:3210/policies
curl -X POST http://localhost:3210/policies/1/approve
```

Replay the automated suite (spawns the app, waits for `/health`, runs all cases, stops the app):

```bash
node --test qa/e2e/policies.e2e.test.js
```

Expected: `# tests 14` / `# pass 14`.

## Notes

- No deploy stage was run — Phase B (Azure DevOps/AKS) was out of scope for this POC; the app runs locally only.
- Playwright .NET was substituted with `node:test` + `fetch` — no `.NET` toolchain was available in this environment. Regenerate as C# via the `playwright-dotnet-scripts` skill when one is.
