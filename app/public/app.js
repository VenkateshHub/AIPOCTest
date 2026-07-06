const form = document.getElementById('policy-form');
const errorMessage = document.getElementById('error-message');
const policiesList = document.getElementById('policies-list');

async function loadPolicies() {
  const res = await fetch('/policies');
  const policies = await res.json();
  policiesList.innerHTML = '';
  for (const policy of policies) {
    const row = document.createElement('div');
    row.className = 'policy-row';
    row.setAttribute('data-policy-id', policy.id);

    const summary = document.createElement('span');
    summary.className = 'policy-summary';
    summary.textContent = `#${policy.id} ${policy.policyholderName} — ${policy.policyType} — $${policy.coverageAmount} — ${policy.status}`;
    row.appendChild(summary);

    if (policy.status === 'pending') {
      const approveBtn = document.createElement('button');
      approveBtn.className = 'approve-btn';
      approveBtn.textContent = 'Approve';
      approveBtn.addEventListener('click', () => decide(policy.id, 'approve'));
      row.appendChild(approveBtn);

      const rejectBtn = document.createElement('button');
      rejectBtn.className = 'reject-btn';
      rejectBtn.textContent = 'Reject';
      rejectBtn.addEventListener('click', () => decide(policy.id, 'reject'));
      row.appendChild(rejectBtn);
    }

    policiesList.appendChild(row);
  }
}

async function decide(id, action) {
  await fetch(`/policies/${id}/${action}`, { method: 'POST' });
  loadPolicies();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMessage.textContent = '';
  const body = {
    policyholderName: document.getElementById('policyholderName').value,
    policyType: document.getElementById('policyType').value,
    coverageAmount: Number(document.getElementById('coverageAmount').value),
  };
  const res = await fetch('/policies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (res.status !== 201) {
    const { error } = await res.json();
    errorMessage.textContent = error;
    return;
  }
  form.reset();
  loadPolicies();
});

loadPolicies();
