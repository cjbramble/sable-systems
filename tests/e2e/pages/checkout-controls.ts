import type { Locator } from '@playwright/test';

export class CheckoutControls {
  constructor(private readonly root: Locator) {}

  get retry() {
    return this.root.getByRole('button', {
      name: 'Retry this order',
      exact: true,
    });
  }

  get history() {
    return this.root.getByRole('link', {
      name: 'View order history',
      exact: true,
    });
  }

  get checkHistory() {
    return this.root.getByRole('link', {
      name: 'Check order history',
      exact: true,
    });
  }

  get startOver() {
    return this.root.getByRole('button', { name: 'Start over', exact: true });
  }

  get keepOrder() {
    return this.root.getByRole('button', {
      name: 'Keep this order',
      exact: true,
    });
  }

  get confirmStartOver() {
    return this.root.getByRole('button', {
      name: 'Start over anyway',
      exact: true,
    });
  }

  get anotherOrder() {
    return this.root.getByRole('button', {
      name: 'Build another order',
      exact: true,
    });
  }

  get returnToCatalog() {
    return this.root.getByRole('button', {
      name: 'Return to catalog',
      exact: true,
    });
  }

  get emptyHeading() {
    return this.root.getByRole('heading', {
      name: 'Queue is empty.',
      exact: true,
    });
  }

  get heading() {
    return this.root.getByRole('heading', {
      name: 'Procurement queue',
      exact: true,
    });
  }

  get close() {
    return this.root.getByRole('button', { name: 'Close', exact: true });
  }
}
