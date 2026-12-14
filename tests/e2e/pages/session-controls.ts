import type { Page } from '@playwright/test';

export class SessionControls {
  constructor(private readonly page: Page) {}

  get signOutButton() {
    return this.page.getByRole('button', { name: 'Sign out', exact: true });
  }

  get accountChanged() {
    return this.page.getByRole('heading', {
      name: 'Your account changed',
      exact: true,
    });
  }

  get reloadAccount() {
    return this.page.getByRole('button', {
      name: 'Reload account',
      exact: true,
    });
  }

  get homeLink() {
    return this.page.getByRole('link', { name: 'SABLE home', exact: true });
  }

  get supportLink() {
    return this.page.getByRole('link', { name: 'COV-E Support', exact: true });
  }

  get error() {
    return this.page
      .getByRole('alert')
      .filter({ hasText: 'Sign-out could not be confirmed.' });
  }

  async signOut() {
    await this.signOutButton.click();
  }
}
