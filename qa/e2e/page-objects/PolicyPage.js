const { resolveLocator } = require('../locator-resolver');

class PolicyPage {
  constructor(page) {
    this.page = page;
  }

  async goto(baseUrl) {
    await this.page.goto(baseUrl);
  }

  policyholderNameInput(ctx) {
    return resolveLocator(this.page, {
      ...ctx,
      description: 'policyholder name input',
      primary: '#policyholderName',
      role: 'textbox',
      name: 'Policyholder name',
    });
  }

  policyTypeSelect(ctx) {
    return resolveLocator(this.page, {
      ...ctx,
      description: 'policy type select',
      primary: '#policyType',
      role: 'combobox',
    });
  }

  coverageAmountInput(ctx) {
    return resolveLocator(this.page, {
      ...ctx,
      description: 'coverage amount input',
      primary: '#coverageAmount',
      role: 'spinbutton',
      name: 'Coverage amount',
    });
  }

  submitButton(ctx) {
    // healed 2026-07-06 (run C63-UI/C64-UI/C72-UI/C73-UI), was: #submit-policy-btn
    // (id renamed to create-policy-btn in the UI; resolver fell through to
    // role+name — see qa/reports/healing-log.json)
    return resolveLocator(this.page, {
      ...ctx,
      description: 'submit application button',
      primary: '#create-policy-btn',
      role: 'button',
      name: 'Submit Application',
      text: 'Submit Application',
      structural: 'form#policy-form button[type="submit"]',
    });
  }

  errorMessage() {
    return this.page.locator('#error-message');
  }

  policyRow(id) {
    return this.page.locator(`.policy-row[data-policy-id="${id}"]`);
  }

  approveButton(id, ctx) {
    return resolveLocator(this.page, {
      ...ctx,
      description: `approve button for policy ${id}`,
      primary: `.policy-row[data-policy-id="${id}"] .approve-btn`,
      role: 'button',
      name: 'Approve',
      text: 'Approve',
      structural: `.policy-row[data-policy-id="${id}"] >> role=button[name="Approve"]`,
    });
  }

  rejectButton(id, ctx) {
    return resolveLocator(this.page, {
      ...ctx,
      description: `reject button for policy ${id}`,
      primary: `.policy-row[data-policy-id="${id}"] .reject-btn`,
      role: 'button',
      name: 'Reject',
      text: 'Reject',
      structural: `.policy-row[data-policy-id="${id}"] >> role=button[name="Reject"]`,
    });
  }
}

module.exports = { PolicyPage };
