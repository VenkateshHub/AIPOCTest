// Insurance Policy Manager POC — implements FR-1..FR-4 (see docs/requirements.md)
const http = require('http');
const fs = require('fs');
const path = require('path');

const STATIC_FILES = {
  '/': { file: 'index.html', type: 'text/html' },
  '/index.html': { file: 'index.html', type: 'text/html' },
  '/app.js': { file: 'app.js', type: 'application/javascript' },
};

const POLICY_TYPES = ['auto', 'home', 'life', 'health'];
const MIN_COVERAGE = 1000;
const MAX_COVERAGE = 5000000;

const policies = []; // in-memory per app/assumptions.md — swap for DB when persistence needed
let nextId = 1;

function json(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function validatePolicyInput(input) {
  const { policyholderName, policyType, coverageAmount } = input;
  if (typeof policyholderName !== 'string' || policyholderName.length < 1 || policyholderName.length > 100) {
    return 'policyholderName is required, 1-100 characters';
  }
  if (typeof policyType !== 'string' || !POLICY_TYPES.includes(policyType)) {
    return `policyType is required and must be one of: ${POLICY_TYPES.join(', ')}`;
  }
  if (
    typeof coverageAmount !== 'number' ||
    !Number.isFinite(coverageAmount) ||
    coverageAmount < MIN_COVERAGE ||
    coverageAmount > MAX_COVERAGE
  ) {
    return `coverageAmount is required, a number between ${MIN_COVERAGE} and ${MAX_COVERAGE}`;
  }
  return null;
}

function transitionPolicy(res, id, targetStatus) {
  const policy = policies.find((p) => p.id === id);
  if (!policy) return json(res, 404, { error: 'policy not found' });
  if (policy.status !== 'pending') {
    return json(res, 409, { error: `policy is already ${policy.status}` });
  }
  policy.status = targetStatus;
  return json(res, 200, policy);
}

const server = http.createServer((req, res) => {
  const { method, url } = req;

  // minimal web UI (static files) — not part of FR-1..FR-4, added for browser-based automation
  if (method === 'GET' && STATIC_FILES[url]) {
    const { file, type } = STATIC_FILES[url];
    const contents = fs.readFileSync(path.join(__dirname, 'public', file));
    res.writeHead(200, { 'Content-Type': type });
    return res.end(contents);
  }

  // FR-4: health check
  if (method === 'GET' && url === '/health') return json(res, 200, { status: 'ok' });

  // FR-2: list policies, newest first
  if (method === 'GET' && url === '/policies') return json(res, 200, [...policies].reverse());

  // FR-1: create policy
  if (method === 'POST' && url === '/policies') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      let input;
      try {
        input = JSON.parse(body);
      } catch {
        return json(res, 400, { error: 'invalid JSON' });
      }
      const error = validatePolicyInput(input);
      if (error) return json(res, 400, { error });
      const policy = {
        id: nextId++,
        policyholderName: input.policyholderName,
        policyType: input.policyType,
        coverageAmount: input.coverageAmount,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      policies.push(policy);
      return json(res, 201, policy);
    });
    return;
  }

  // FR-3: approve/reject policy
  const m = url.match(/^\/policies\/(\d+)\/(approve|reject)$/);
  if (method === 'POST' && m) {
    const id = Number(m[1]);
    const targetStatus = m[2] === 'approve' ? 'approved' : 'rejected';
    return transitionPolicy(res, id, targetStatus);
  }

  json(res, 404, { error: 'not found' });
});

const port = process.env.PORT || 3210;
server.listen(port, () => console.log(`insurance-policy-manager listening on :${port}`));
