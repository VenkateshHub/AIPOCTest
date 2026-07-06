# QA Pipeline Manifest — Insurance Policy Manager POC

## Run 1 (2026-07-06) — API-only pipeline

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

### Stage log

| Stage | Skill | Executed as | Status |
|---|---|---|---|
| 1 build | app-scaffolding | full | done |
| 2 stories | jira-story-writer | pushed to real Jira (SCRUM-13..16) | done |
| 3 cases | test-case-generator | pushed to real TestRail (C63..C76), linked back to Jira | done |
| 4 scripts | playwright-dotnet-scripts | node:test substitution (no dotnet) | done |
| 5 data | test-data-generator | 8 named fixtures, exact boundary values (1000 / 5000000) | done |
| 6 run+report | test-runner-bug-reporter | node --test + report, health-gate before run | done, 14/14 |

## Run 2 (2026-07-06) — same requirements, updated skills (ExtentReports + self-healing)

Re-ran the same requirements through the updated `test-runner-bug-reporter` skill: interactive
HTML dashboard (ExtentReports substitution), self-healing web-element locators, and
outcome-based branch push. Added a minimal web UI (`app/public/`) since self-healing
*web-element* locators need a DOM to resolve against — the original app was API-only.

| Field | Value |
|---|---|
| web_ui_added | `app/public/index.html`, `app/public/app.js` — policy form + list, served by `app/server.js` |
| browser_automation | Playwright (Node) — real Chromium, `qa/e2e/policies-ui.e2e.test.js`, Page Object in `qa/e2e/page-objects/PolicyPage.js` |
| self_healing_resolver | `qa/e2e/locator-resolver.js` — primary CSS id → role+name → text → data-testid → structural, in that order |
| locator_drift_introduced | `app/public/index.html` submit button id renamed `submit-policy-btn` → `create-policy-btn` (simulates a real UI tweak) |
| healing_events | 4 — all on the submit button, all healed via `role+name` strategy (`qa/reports/healing-log.json`) |
| test_run_result | 18/18 pass (14 API cases + 4 new UI cases: C63-UI, C64-UI, C72-UI, C73-UI) |
| dashboard | `qa/reports/extent-report/index.html` — self-contained HTML, pass/fail summary, filterable list, embedded screenshots on failure (none needed — 0 failures) |
| branch_decision | **Clean pass + healing occurred → pushed to `self-heal/2026-07-06-run2` (not main), awaiting review** (per test-runner-bug-reporter step 9) |
| page_object_patch | `PolicyPage.js` submit locator updated to `#create-policy-btn` post-run, old id kept as an audit comment |

### Stage log (updated skill only — stages 1-5 unchanged from Run 1)

| Stage | Skill | Executed as | Status |
|---|---|---|---|
| 2 (new) self-healing | test-runner-bug-reporter step 2 | resolver + page object, real Playwright/Chromium | done, 4 healings |
| 3 (new) dashboard | test-runner-bug-reporter step 3 | custom HTML generator (ExtentReports substitution) | done |
| 9 (new) branch decision | test-runner-bug-reporter step 9 | pushed `self-heal/2026-07-06-run2`, not main | done, pending human review |
