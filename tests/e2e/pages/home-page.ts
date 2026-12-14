import type { Page } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  async goto() {
    return this.page.goto('/');
  }

  get procurementLink() {
    return this.page.getByRole('link', {
      name: 'Enter procurement',
      exact: true,
    });
  }

  get supportLink() {
    return this.page.getByRole('link', { name: 'COV-E Support', exact: true });
  }

  get ordersLink() {
    return this.page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: 'Orders', exact: true });
  }

  async openOrders() {
    await this.ordersLink.click();
  }
}
