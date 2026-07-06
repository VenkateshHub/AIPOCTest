// ExtentReports-style interactive HTML dashboard generator.
// Substitutes AventStack.ExtentReports (dotnet-only) with a self-contained, hand-built
// HTML report — same shape the SKILL.md describes: pass/fail/skip summary, filterable
// per-test list, embedded screenshots on failure. No server or external assets required.
//
// Usage: node generate-report.js <tap-file> <healing-log-json> <output-dir>
const fs = require('fs');
const path = require('path');

const [, , tapFile, healingLogFile, outputDir] = process.argv;

function parseTap(tapText) {
  const lines = tapText.split('\n');
  const tests = [];
  let current = null;
  let pendingErrorLines = [];
  let collectingError = false;

  for (const line of lines) {
    const resultMatch = line.match(/^(ok|not ok) \d+ - (.+)$/);
    if (resultMatch) {
      if (current) tests.push(current);
      collectingError = false;
      pendingErrorLines = [];
      const [, status, fullName] = resultMatch;
      const idMatch = fullName.match(/^([A-Za-z0-9-]+):\s*(.+)$/);
      current = {
        status: status === 'ok' ? 'pass' : 'fail',
        caseId: idMatch ? idMatch[1] : null,
        name: fullName.trim(),
        duration_ms: null,
        error: null,
      };
      continue;
    }
    if (!current) continue;

    const durMatch = line.match(/duration_ms:\s*([\d.]+)/);
    if (durMatch) current.duration_ms = parseFloat(durMatch[1]);

    if (/^\s*error:\s*\|-\s*$/.test(line)) {
      collectingError = true;
      continue;
    }
    const inlineErr = line.match(/^\s*error:\s*(.+)$/);
    if (inlineErr && !collectingError) {
      current.error = inlineErr[1].replace(/^['"]|['"]$/g, '');
      continue;
    }
    if (collectingError) {
      if (/^\s{4}\S/.test(line)) {
        pendingErrorLines.push(line.trim());
      } else if (line.trim() === '...' || /^\s*code:/.test(line)) {
        collectingError = false;
        current.error = pendingErrorLines.join(' ').slice(0, 300);
      }
    }
  }
  if (current) tests.push(current);
  return tests;
}

function screenshotDataUri(screenshotDir, caseId) {
  if (!caseId) return null;
  const file = path.join(screenshotDir, `${caseId}.png`);
  if (!fs.existsSync(file)) return null;
  const b64 = fs.readFileSync(file).toString('base64');
  return `data:image/png;base64,${b64}`;
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderDashboard(tests, healingEvents, screenshotDir) {
  const pass = tests.filter((t) => t.status === 'pass').length;
  const fail = tests.filter((t) => t.status === 'fail').length;
  const total = tests.length;
  const passPct = total ? Math.round((pass / total) * 100) : 0;

  const rows = tests
    .map((t) => {
      const shot = t.status === 'fail' ? screenshotDataUri(screenshotDir, t.caseId) : null;
      return `
      <tr class="row-${t.status}">
        <td class="badge badge-${t.status}">${t.status === 'pass' ? 'PASS' : 'FAIL'}</td>
        <td>${escapeHtml(t.name)}</td>
        <td>${t.duration_ms != null ? t.duration_ms.toFixed(1) + ' ms' : '-'}</td>
        <td>${t.error ? `<span class="error">${escapeHtml(t.error)}</span>` : '-'}</td>
        <td>${shot ? `<img class="screenshot" src="${shot}" alt="failure screenshot for ${escapeHtml(t.caseId)}" />` : '-'}</td>
      </tr>`;
    })
    .join('\n');

  const healingRows = healingEvents.length
    ? healingEvents
        .map(
          (h) => `
      <tr>
        <td>${escapeHtml(h.testCaseId)}</td>
        <td>${escapeHtml(h.description)}</td>
        <td><code>${escapeHtml(h.oldLocator)}</code></td>
        <td><code>${escapeHtml(h.newLocator)}</code></td>
        <td>${escapeHtml(h.strategyUsed)}</td>
      </tr>`
        )
        .join('\n')
    : `<tr><td colspan="5">No locators required healing this run.</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Test Run Dashboard — Insurance Policy Manager</title>
<style>
  body { font-family: -apple-system, sans-serif; margin: 2rem; color: #1a1a1a; background: #fafafa; }
  h1 { margin-bottom: 0.25rem; }
  .summary { display: flex; gap: 1rem; margin: 1.5rem 0; }
  .summary-card { flex: 1; padding: 1rem; border-radius: 8px; text-align: center; }
  .summary-card.total { background: #e8eef7; }
  .summary-card.pass { background: #e3f6e8; }
  .summary-card.fail { background: #fbe8e8; }
  .summary-card .count { font-size: 2rem; font-weight: 700; }
  .bar { height: 24px; border-radius: 12px; overflow: hidden; display: flex; margin: 1rem 0 2rem; background: #eee; }
  .bar-pass { background: #34a853; }
  .bar-fail { background: #ea4335; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 2rem; background: white; }
  th, td { text-align: left; padding: 0.5rem 0.75rem; border-bottom: 1px solid #eee; font-size: 0.9rem; vertical-align: top; }
  th { background: #f2f2f2; }
  .badge { font-weight: 700; font-size: 0.75rem; border-radius: 4px; padding: 2px 6px; }
  .badge-pass { background: #34a853; color: white; }
  .badge-fail { background: #ea4335; color: white; }
  .error { color: #b3261e; }
  .screenshot { max-width: 200px; border: 1px solid #ccc; border-radius: 4px; }
  code { background: #f2f2f2; padding: 1px 4px; border-radius: 3px; }
  .filter-buttons button { margin-right: 0.5rem; padding: 4px 12px; border-radius: 6px; border: 1px solid #ccc; background: white; cursor: pointer; }
  .filter-buttons button.active { background: #1a73e8; color: white; border-color: #1a73e8; }
</style>
</head>
<body>
  <h1>Insurance Policy Manager — Test Run Dashboard</h1>
  <p>Generated ${new Date().toISOString()}</p>

  <div class="summary">
    <div class="summary-card total"><div class="count">${total}</div>Total</div>
    <div class="summary-card pass"><div class="count">${pass}</div>Passed</div>
    <div class="summary-card fail"><div class="count">${fail}</div>Failed</div>
  </div>
  <div class="bar">
    <div class="bar-pass" style="width:${passPct}%"></div>
    <div class="bar-fail" style="width:${100 - passPct}%"></div>
  </div>

  <div class="filter-buttons">
    <button class="active" onclick="filterRows('all', this)">All (${total})</button>
    <button onclick="filterRows('pass', this)">Passed (${pass})</button>
    <button onclick="filterRows('fail', this)">Failed (${fail})</button>
  </div>

  <table id="results-table">
    <thead><tr><th>Status</th><th>Test</th><th>Duration</th><th>Error</th><th>Screenshot</th></tr></thead>
    <tbody>
${rows}
    </tbody>
  </table>

  <h2>Self-healing locator events</h2>
  <table>
    <thead><tr><th>Case</th><th>Element</th><th>Old locator</th><th>New locator</th><th>Strategy</th></tr></thead>
    <tbody>
${healingRows}
    </tbody>
  </table>

  <script>
    function filterRows(kind, btn) {
      document.querySelectorAll('.filter-buttons button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('#results-table tbody tr').forEach((row) => {
        row.style.display = kind === 'all' || row.classList.contains('row-' + kind) ? '' : 'none';
      });
    }
  </script>
</body>
</html>
`;
}

const tapText = fs.readFileSync(tapFile, 'utf8');
const tests = parseTap(tapText);
const healingEvents = fs.existsSync(healingLogFile) ? JSON.parse(fs.readFileSync(healingLogFile, 'utf8')) : [];
const screenshotDir = path.join(outputDir, 'screenshots');

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, 'index.html'), renderDashboard(tests, healingEvents, screenshotDir));

console.log(`Dashboard written to ${path.join(outputDir, 'index.html')}`);
console.log(`${tests.length} tests parsed: ${tests.filter((t) => t.status === 'pass').length} pass, ${tests.filter((t) => t.status === 'fail').length} fail`);
console.log(`${healingEvents.length} healing event(s)`);
