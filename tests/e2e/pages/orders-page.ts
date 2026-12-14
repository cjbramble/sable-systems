import type { Page } from '@playwright/test';
import { SessionControls } from './session-controls';

export class OrdersPage {
  readonly session: SessionControls;
  constructor(private readonly page: Page) {
    this.session = new SessionControls(page);
  }

  get heading() {
    return this.page.getByRole('heading', {
      name: 'Order history.',
      exact: true,
    });
  }

  get signedInUser() {
    return this.page.locator('.shop-account strong');
  }

  get next() {
    return this.page.getByRole('button', { name: 'Next', exact: true });
  }

  get previous() {
    return this.page.getByRole('button', { name: 'Previous', exact: true });
  }

  get pagination() {
    return this.page.locator('.orders-pagination strong');
  }

  get searchInput() {
    return this.page.getByLabel('Search order history', { exact: true });
  }

  get table() {
    return this.page.getByRole('table');
  }

  get columnHeaders() {
    return this.table.getByRole('columnheader');
  }

  get loadingError() {
    return this.page.getByRole('alert');
  }

  async retryLoading() {
    await this.page
      .getByRole('button', { name: 'Retry order history', exact: true })
      .click();
  }

  async submitSearch(query: string) {
    await this.searchInput.fill(query);
    await this.page
      .getByRole('button', { name: 'Search', exact: true })
      .click();
  }

  get orderRows() {
    return this.table.locator('tbody').getByRole('row');
  }

  orderCells(orderId: string) {
    return this.orderRows
      .filter({ has: this.page.getByText(orderId, { exact: true }) })
      .getByRole('cell');
  }

  async search(query: string) {
    const [response] = await Promise.all([
      this.page.waitForResponse((response) => {
        const url = new URL(response.url());
        return (
          url.pathname === '/api/orders' &&
          response.request().method() === 'GET' &&
          url.searchParams.get('query') === query
        );
      }),
      this.submitSearch(query),
    ]);
    return response;
  }

  async reload() {
    await this.page.reload();
  }

  async goto() {
    return this.page.goto('/orders');
  }

  async goHome() {
    await this.session.homeLink.click();
    await this.page.waitForURL((url) => url.pathname === '/');
  }

  async signOut() {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname === '/api/auth/logout' &&
          response.request().method() === 'POST',
      ),
      this.session.signOut(),
    ]);
    await this.page.waitForURL((url) => url.pathname === '/login');
    return response;
  }
}
