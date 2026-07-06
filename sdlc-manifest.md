# QA Pipeline Manifest — Insurance Policy Manager POC (run: 2026-07-06)

| Field | Value |
|---|---|
| requirements_doc | docs/requirements.md |
| repo_path | app/ |
| assumptions | app/assumptions.md |
| traceability | app/requirements-traceability.md |
| stack | node (stdlib http, zero deps) |
| app_name | insurance-policy-manager |
| app_url | http://localhost:3210 (local only — no deploy stage run) |
| jira_project | SCRUM (https://vrbollavaram.atlassian.net) |
| jira_stories | SCRUM-13, SCRUM-14, SCRUM-15, SCRUM-16 |
| testrail_project | 2 (section 55 "Insurance Policy Manager") |
| testrail_cases | C63..C76 (14 cases: 7 positive, 5 negative, 2 boundary... see qa/test-cases/test-cases.json for exact split) |
| feature_files | qa/e2e/policies.e2e.test.js (node:test substitution — no dotnet toolchain) |
| test_data_manifest | qa/test-data/fixtures.json (8 named sets) |
| last_run_report | qa/reports/test-run-report.md — 14/14 pass |
| bugs_filed | none (0 failures) |

## Stage log

| Stage | Skill | Executed as | Status |
|---|---|---|---|
| 1 build | app-scaffolding | full | done |
| 2 stories | jira-story-writer | pushed to real Jira (SCRUM-13..16) | done |
| 3 cases | test-case-generator | pushed to real TestRail (C63..C76), linked back to Jira | done |
| 4 scripts | playwright-dotnet-scripts | node:test substitution (no dotnet) | done |
| 5 data | test-data-generator | 8 named fixtures, exact boundary values (1000 / 5000000) | done |
| 6 run+report | test-runner-bug-reporter | node --test + report, health-gate before run | done, 14/14 |
