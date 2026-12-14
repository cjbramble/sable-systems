import { orderDetails } from './fixtures/order';
import { mara, imani } from './fixtures/accounts';
import { expect, test } from './fixtures/app';

test.use({ modelResponses: [] });

for (const keyboard of [false, true]) {
  test(`focuses and associates a rejected login (${keyboard ? 'keyboard' : 'pointer'})`, async ({
    page,
    loginPage,
  }) => {
    await loginPage.goto();
    const { email, password, submit, error } = loginPage;
    await loginPage.fillCredentials(mara.email, 'Wrong-access-123!');
    if (keyboard) await password.press('Enter');
    else await submit.click();

    await expect(error).toContainText('credentials were not recognized');
    await expect(error).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(email).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(password).toBeFocused();
    await expect(email).toHaveAccessibleDescription(
      'The supplied access credentials were not recognized.',
    );
    await expect(password).toHaveAccessibleDescription(
      'The supplied access credentials were not recognized.',
    );
    await password.fill(mara.password);
    await password.press('Enter');
    await page.waitForURL((url) => url.pathname === '/support');
  });
}

for (const height of [800, 568]) {
  test(`hands checkout focus to the receipt and empty queue at 320x${height}`, async ({
    page,
    loginPage,
    shopPage,
  }) => {
    await loginPage.goto('/shop');
    await loginPage.signIn(imani, '/shop');
    await page.setViewportSize({ width: 320, height });
    await shopPage.addCase('SBL-RPC-12');
    await shopPage.openCart();
    await shopPage.fillOrder(orderDetails('MCS-FOCUS-RECEIPT'));
    await shopPage.chargeConsent.check();
    await shopPage.placeOrderButton.focus();
    await shopPage.placeOrderButton.press('Enter');
    await expect(shopPage.confirmationHeading).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(shopPage.cartTrigger).toBeFocused();
    await shopPage.openCart();
    await expect(shopPage.confirmationHeading).toBeFocused();
    await page.keyboard.press('Tab');
    const history = shopPage.checkout.history;
    await expect(history).toBeFocused();
    await expect(history).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Tab');
    const another = shopPage.checkout.anotherOrder;
    await expect(another).toBeFocused();
    await expect(another).toBeInViewport({ ratio: 1 });
    await another.press('Enter');
    await expect(shopPage.checkout.emptyHeading).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(shopPage.cart).not.toBeVisible();
    await expect(shopPage.cartTrigger).toBeFocused();
  });
}

test('scrolls receipt actions into a short viewport without moving the header or close button', async ({
  page,
  loginPage,
  shopPage,
}) => {
  await loginPage.goto('/shop');
  await loginPage.signIn(imani, '/shop');
  await page.setViewportSize({ width: 320, height: 568 });
  await shopPage.addCase('SBL-RPC-12');
  await shopPage.openCart();
  await shopPage.fillOrder(orderDetails('MCS-SCROLL-RECEIPT'));
  await shopPage.chargeConsent.check();
  expect((await shopPage.placeOrder()).status()).toBe(201);
  await expect(shopPage.confirmationHeading).toBeVisible();
  const heading = shopPage.checkout.heading;
  const originalTop = (await heading.boundingBox())!.y;
  await page.mouse.move(160, 480);
  await page.mouse.wheel(0, 1200);
  const another = shopPage.checkout.anotherOrder;
  await expect(another).toBeInViewport({ ratio: 1 });
  await expect(shopPage.checkout.history).toBeInViewport({ ratio: 1 });
  await expect(heading).toBeInViewport({ ratio: 1 });
  expect((await heading.boundingBox())!.y).toBeCloseTo(originalTop, 1);
  await expect(shopPage.checkout.close).toBeInViewport({ ratio: 1 });
  await another.click();
  await expect(shopPage.checkout.returnToCatalog).toBeInViewport({ ratio: 1 });
});

test('keeps empty, populated, and error cart actions reachable in a short viewport', async ({
  page,
  loginPage,
  shopPage,
}) => {
  await loginPage.goto('/shop');
  await loginPage.signIn(imani, '/shop');
  await page.setViewportSize({ width: 320, height: 568 });
  await shopPage.openCart();
  await expect(shopPage.checkout.emptyHeading).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(shopPage.checkout.returnToCatalog).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(shopPage.cartTrigger).toBeFocused();
  await shopPage.addCase('SBL-RPC-12');
  await shopPage.openCart();
  await shopPage.fillOrder(orderDetails('MCS-FOCUS-ERROR'));
  await shopPage.chargeConsent.check();
  await page.route('**/api/orders', (route) => route.abort('failed'));
  await shopPage.submitOrder();
  await expect(shopPage.checkoutError).toBeVisible();
  const retry = shopPage.checkout.retry;
  await retry.focus();
  await expect(retry).toBeInViewport({ ratio: 1 });
  await expect(shopPage.checkout.heading).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(shopPage.cartTrigger).toBeFocused();
});
