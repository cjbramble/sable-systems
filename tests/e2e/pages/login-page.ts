import { expect, type Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  get submit() {
    return this.page.getByRole('button', {
      name: 'Enter authorized channel',
      exact: true,
    });
  }

  get checking() {
    return this.page.getByRole('button', {
      name: 'Checking channel…',
      exact: true,
    });
  }

  get email() {
    return this.page.getByLabel('Authorized email');
  }

  get password() {
    return this.page.getByLabel('Access phrase');
  }

  get error() {
    return this.page.locator('#login-error');
  }

  get heading() {
    return this.page.getByRole('heading', {
      name: 'Verify identity',
      exact: true,
    });
  }

  async goto(destination = '/support') {
    return this.page.goto(`/login?next=${encodeURIComponent(destination)}`);
  }

  async goHome() {
    await this.page
      .getByRole('link', { name: 'Return to SABLE Systems' })
      .click();
    await this.page.waitForURL((url) => url.pathname === '/');
  }

  // The form re-renders its controlled inputs while the session check runs,
  // which can clear values typed earlier. Wait until it accepts input, and
  // confirm both values before submitting.
  async fillCredentials(email: string, password: string) {
    const { submit, email: emailInput, password: passwordInput } = this;
    await expect(submit).toBeEnabled();
    await emailInput.fill(email);
    await passwordInput.fill(password);
    await expect(emailInput).toHaveValue(email);
    await expect(passwordInput).toHaveValue(password);
  }

  async signIn(
    { email, password }: { email: string; password: string },
    destination = '/support',
  ) {
    await this.fillCredentials(email, password);
    await this.submit.click();
    await this.page.waitForURL(
      (url) => url.pathname + url.search === destination,
    );
  }
}
