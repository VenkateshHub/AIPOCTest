// E2E suite — Insurance Policy Manager POC
// Playwright .NET substituted with node:test + fetch (no dotnet toolchain on this
// machine); same case coverage, same @TestRail/@SCRUM traceability tags. Swap to
// playwright-dotnet-scripts output when a .NET toolchain is available.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const path = require('node:path');

const fixtures = require('../test-data/fixtures.json');
const BASE = 'http://localhost:3210';
let server;

before(async () => {
  server = spawn('node', [path.join(__dirname, '../../app/server.js')], { stdio: 'ignore' });
  for (let i = 0; i < 20; i++) {
    try {
      if ((await fetch(`${BASE}/health`)).status === 200) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('app did not become healthy');
});

after(() => server.kill());

const post = (url, body) =>
  fetch(`${BASE}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

// @TestRail-C76 @SCRUM-16
test('C76: health endpoint returns 200', async () => {
  assert.strictEqual((await fetch(`${BASE}/health`)).status, 200);
});

// @TestRail-C71 @SCRUM-14
test('C71: list returns an empty array when no policies exist', async () => {
  const res = await fetch(`${BASE}/policies`);
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), []);
});

// @TestRail-C63 @SCRUM-13
test('C63: create policy with valid input returns 201, id, status pending', async () => {
  const res = await post('/policies', fixtures.valid_policy);
  assert.strictEqual(res.status, 201);
  const policy = await res.json();
  assert.ok(policy.id);
  assert.strictEqual(policy.policyholderName, fixtures.valid_policy.policyholderName);
  assert.strictEqual(policy.status, 'pending');
  assert.ok(policy.createdAt);
});

// @TestRail-C64 @SCRUM-13
test('C64: create policy with empty policyholderName returns 400', async () => {
  const res = await post('/policies', fixtures.empty_policyholder_policy);
  assert.strictEqual(res.status, 400);
  assert.ok((await res.json()).error);
});

// @TestRail-C65 @SCRUM-13
test('C65: create policy with invalid policyType returns 400', async () => {
  const res = await post('/policies', fixtures.invalid_policytype_policy);
  assert.strictEqual(res.status, 400);
  assert.ok((await res.json()).error);
});

// @TestRail-C66 @SCRUM-13
test('C66: create policy with coverageAmount below minimum returns 400', async () => {
  const res = await post('/policies', fixtures.below_min_coverage_policy);
  assert.strictEqual(res.status, 400);
  assert.ok((await res.json()).error);
});

// @TestRail-C67 @SCRUM-13
test('C67: create policy with coverageAmount above maximum returns 400', async () => {
  const res = await post('/policies', fixtures.above_max_coverage_policy);
  assert.strictEqual(res.status, 400);
  assert.ok((await res.json()).error);
});

// @TestRail-C68 @SCRUM-13
test('C68: create policy at minimum coverageAmount boundary (1000) returns 201', async () => {
  assert.strictEqual(fixtures.min_boundary_coverage_policy.coverageAmount, 1000);
  const res = await post('/policies', fixtures.min_boundary_coverage_policy);
  assert.strictEqual(res.status, 201);
});

// @TestRail-C69 @SCRUM-13
test('C69: create policy at maximum coverageAmount boundary (5000000) returns 201', async () => {
  assert.strictEqual(fixtures.max_boundary_coverage_policy.coverageAmount, 5000000);
  const res = await post('/policies', fixtures.max_boundary_coverage_policy);
  assert.strictEqual(res.status, 201);
});

// @TestRail-C70 @SCRUM-14
test('C70: list returns policies newest first', async () => {
  const a = await (await post('/policies', fixtures.valid_policy)).json();
  const b = await (await post('/policies', fixtures.second_valid_policy)).json();
  const list = await (await fetch(`${BASE}/policies`)).json();
  assert.ok(
    list.findIndex((p) => p.id === b.id) < list.findIndex((p) => p.id === a.id),
    'newer policy must appear before older policy'
  );
});

// @TestRail-C72 @SCRUM-15
test('C72: approve a pending policy returns 200 with status approved', async () => {
  const policy = await (await post('/policies', fixtures.valid_policy)).json();
  const res = await post(`/policies/${policy.id}/approve`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual((await res.json()).status, 'approved');
});

// @TestRail-C73 @SCRUM-15
test('C73: reject a pending policy returns 200 with status rejected', async () => {
  const policy = await (await post('/policies', fixtures.valid_policy)).json();
  const res = await post(`/policies/${policy.id}/reject`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual((await res.json()).status, 'rejected');
});

// @TestRail-C74 @SCRUM-15
test('C74: approve unknown policy id returns 404', async () => {
  const res = await post('/policies/99999/approve');
  assert.strictEqual(res.status, 404);
});

// @TestRail-C75 @SCRUM-15
test('C75: approve an already-decided policy returns 409', async () => {
  const policy = await (await post('/policies', fixtures.valid_policy)).json();
  await post(`/policies/${policy.id}/approve`);
  const res = await post(`/policies/${policy.id}/approve`);
  assert.strictEqual(res.status, 409);
  assert.ok((await res.json()).error);
});
