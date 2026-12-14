# Playwright browser tests

The [Chromium suite](../playwright.config.ts) exercises the built app with a
fresh in-memory D1 database per test. It needs permission to listen on loopback.
The [app fixture](../tests/e2e/fixtures/app.ts) replaces outbound model calls
and blocks unexpected destinations. No API key or running dev server is needed.

## Run and debug

After `npm ci` and `npx playwright install chromium`, run from the project root.

```sh
npm run test:e2e
npm run test:e2e -- tests/e2e/checkout.spec.ts --workers=2
npx playwright test tests/e2e/checkout.spec.ts --debug
npx playwright show-report
```

The npm command builds first. Direct Playwright commands reuse the last build,
so rebuild after app changes. Use `npx playwright test --list` to check discovery
without starting the app. Failures retain screenshots and traces in
`test-results/`. The HTML report is in `playwright-report/`.

Local runs default to one worker. CI uses two and runs files in parallel with
no retries. To check for order dependence, run a file alone and repeat it with
`--repeat-each=3 --workers=2`. The separate `npm run demo:record` command makes
billed live calls.

## Add a scenario

Use the Page Object Model (POM). A page object owns the controls and actions
for one screen. The spec describes what the user does and asserts the result.
Fixtures provide fresh objects bound to the test's browser tab.

```ts
import { imani } from './fixtures/accounts';
import { expect, test } from './fixtures/app';

test.use({ modelResponses: [] });

test('opens an empty cart', async ({ loginPage, shopPage }) => {
  await loginPage.goto('/shop');
  await loginPage.signIn(imani, '/shop');
  await shopPage.openCart();
  await expect(shopPage.checkout.emptyHeading).toBeVisible();
});
```

- Choose `modelResponses: []` when no chat completion is expected. Use
  `modelReply` for a repeatable answer or an ordered `modelResponses` sequence
  for retries and errors. The fixture checks for extra and unused responses.
- Reuse [accounts](../tests/e2e/fixtures/accounts.ts) and
  [order details](../tests/e2e/fixtures/order.ts). Keep boundary dates and
  expected business values explicit in the scenario.
- Prefer roles and labels in [page objects](../tests/e2e/pages/). Scope
  repeated controls to their dialog, item, or message. Extract a component
  when controls form a group, as in [checkout](../tests/e2e/pages/checkout-controls.ts)
  and [support recovery](../tests/e2e/pages/support-recovery.ts).
- Use retrying locator assertions. Register response or popup listeners before
  the triggering click. Avoid fixed sleeps. Keep network failures, keyboard input,
  and layout measurements visible in the spec.
- For a second tab, construct the relevant page object with that tab, as in
  [checkout recovery](../tests/e2e/checkout-recovery.spec.ts). Never share
  mutable browser or database state across tests.
