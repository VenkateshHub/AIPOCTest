// Self-healing locator resolver — see test-runner-bug-reporter SKILL.md step 2.
// Strategy order: authored primary locator -> role+accessible name -> visible text
// -> data-testid -> structural (scoped CSS fallback). Only falls through when the
// current strategy fails to resolve to exactly one element.

const healingEvents = [];

function getHealingEvents() {
  return healingEvents;
}

async function countOf(locator) {
  try {
    return await locator.count();
  } catch {
    return 0;
  }
}

/**
 * @param {import('playwright').Page} page
 * @param {{
 *   description: string,
 *   scenario: string,
 *   testCaseId: string,
 *   primary: string,
 *   role?: string,
 *   name?: string,
 *   text?: string,
 *   testId?: string,
 *   structural?: string,
 * }} spec
 */
async function resolveLocator(page, spec) {
  const primary = page.locator(spec.primary);
  if ((await countOf(primary)) === 1) return primary;

  const fallbacks = [
    spec.role && spec.name
      ? { strategy: 'role+name', locator: page.getByRole(spec.role, { name: spec.name }), selectorDesc: `role=${spec.role}[name="${spec.name}"]` }
      : null,
    spec.text
      ? { strategy: 'text', locator: page.getByText(spec.text, { exact: true }), selectorDesc: `text="${spec.text}"` }
      : null,
    spec.testId
      ? { strategy: 'data-testid', locator: page.getByTestId(spec.testId), selectorDesc: `[data-testid="${spec.testId}"]` }
      : null,
    spec.structural
      ? { strategy: 'structural', locator: page.locator(spec.structural), selectorDesc: spec.structural }
      : null,
  ].filter(Boolean);

  for (const fallback of fallbacks) {
    if ((await countOf(fallback.locator)) === 1) {
      healingEvents.push({
        scenario: spec.scenario,
        testCaseId: spec.testCaseId,
        description: spec.description,
        oldLocator: spec.primary,
        newLocator: fallback.selectorDesc,
        strategyUsed: fallback.strategy,
        healedAt: new Date().toISOString(),
      });
      return fallback.locator;
    }
  }

  throw new Error(`Unable to resolve locator for "${spec.description}" (primary: ${spec.primary}) — no strategy matched exactly one element`);
}

module.exports = { resolveLocator, getHealingEvents };
