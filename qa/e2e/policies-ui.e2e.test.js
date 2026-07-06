// Browser-based UI regression suite — Insurance Policy Manager POC
// Real Playwright (Node) driving a real Chromium instance. This is the browser-locator
// analog of playwright-dotnet-scripts/test-runner-bug-reporter (substituted for
// Playwright .NET/NUnit — no dotnet toolchain available). Exercises the same
// acceptance criteria as the API suite (qa/e2e/policies.e2e.test.js), but through the
// UI, using self-healing locators (qa/e2e/locator-resolver.js).
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

const { PolicyPage } = require('./page-objects/PolicyPage');
const { getHealingEvents } = require('./locator-resolver');

const BASE = 'http://localhost:3210';
const REPORTS_DIR = path.join(__dirname, '../reports');
const SCREENSHOT_DIR = path.join(REPORTS_DIR, 'extent-report', 'screenshots');

let server, browser, page, policyPage;

before(async () => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

  server = spawn('node', [path.join(__dirname, '../../app/server.js')], { stdio: 'ignore' });
  for (let i = 0; i < 20; i++) {
    try {
      if ((await fetch(`${BASE}/health`)).status === 200) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }

  browser = await chromium.launch();
  page = await browser.newPage();
  policyPage = new PolicyPage(page);
});

after(async () => {
  fs.writeFileSync(path.join(REPORTS_DIR, 'healing-log.json'), JSON.stringify(getHealingEvents(), null, 2));
  await browser?.close();
  server?.kill();
});

async function withScreenshotOnFailure(testId, fn) {
  try {
    await fn();
  } catch (err) {
    const screenshotPath = path.join(SCREENSHOT_DIR, `${testId}.png`);
    await page.screenshot({ path: screenshotPath }).catch(() => {});
    err.screenshotPath = screenshotPath;
    throw err;
  }
}

async function findRowIdByName(name) {
  const rows = page.locator('.policy-row');
  const count = await rows.count();
  for (let i = 0; i < count; i++) {
    const text = await rows.nth(i).locator('.policy-summary').textContent();
    if (text.includes(name)) return rows.nth(i).getAttribute('data-policy-id');
  }
  throw new Error(`row with name "${name}" not found`);
}

// @TestRail-C63-UI @SCRUM-13
test('C63-UI: create a policy via the UI with valid input', async () => {
  await withScreenshotOnFailure('C63-UI', async () => {
    const ctx = { scenario: 'Create a policy with valid input (UI)', testCaseId: 'C63-UI' };
    await policyPage.goto(BASE);
    await (await policyPage.policyholderNameInput(ctx)).fill('Jane Doe');
    await (await policyPage.policyTypeSelect(ctx)).selectOption('auto');
    await (await policyPage.coverageAmountInput(ctx)).fill('25000');
    await (await policyPage.submitButton(ctx)).click();
    await page.waitForSelector('.policy-row');
    const summary = await page.locator('.policy-row .policy-summary').first().textContent();
    assert.ok(summary.includes('Jane Doe'));
    assert.ok(summary.includes('pending'));
  });
});

// @TestRail-C64-UI @SCRUM-13
test('C64-UI: reject a policy with an empty policyholderName', async () => {
  await withScreenshotOnFailure('C64-UI', async () => {
    const ctx = { scenario: 'Reject empty policyholderName (UI)', testCaseId: 'C64-UI' };
    await (await policyPage.policyholderNameInput(ctx)).fill('');
    await (await policyPage.coverageAmountInput(ctx)).fill('25000');
    await (await policyPage.submitButton(ctx)).click();
    await page.waitForFunction(() => document.getElementById('error-message').textContent.length > 0, { timeout: 2000 });
    const error = await policyPage.errorMessage().textContent();
    assert.ok(error && error.length > 0, 'expected a validation error message');
  });
});

// @TestRail-C72-UI @SCRUM-15
test('C72-UI: approve a pending policy via the UI', async () => {
  await withScreenshotOnFailure('C72-UI', async () => {
    const ctx = { scenario: 'Approve a pending policy (UI)', testCaseId: 'C72-UI' };
    await (await policyPage.policyholderNameInput(ctx)).fill('Approve Me');
    await (await policyPage.policyTypeSelect(ctx)).selectOption('home');
    await (await policyPage.coverageAmountInput(ctx)).fill('30000');
    await (await policyPage.submitButton(ctx)).click();
    await page.waitForTimeout(150);
    const id = await findRowIdByName('Approve Me');
    await (await policyPage.approveButton(id, ctx)).click();
    await page.waitForTimeout(150);
    const summary = await policyPage.policyRow(id).locator('.policy-summary').textContent();
    assert.ok(summary.includes('approved'));
  });
});

// @TestRail-C73-UI @SCRUM-15
test('C73-UI: reject a pending policy via the UI', async () => {
  await withScreenshotOnFailure('C73-UI', async () => {
    const ctx = { scenario: 'Reject a pending policy (UI)', testCaseId: 'C73-UI' };
    await (await policyPage.policyholderNameInput(ctx)).fill('Reject Me');
    await (await policyPage.policyTypeSelect(ctx)).selectOption('life');
    await (await policyPage.coverageAmountInput(ctx)).fill('40000');
    await (await policyPage.submitButton(ctx)).click();
    await page.waitForTimeout(150);
    const id = await findRowIdByName('Reject Me');
    await (await policyPage.rejectButton(id, ctx)).click();
    await page.waitForTimeout(150);
    const summary = await policyPage.policyRow(id).locator('.policy-summary').textContent();
    assert.ok(summary.includes('rejected'));
  });
});
