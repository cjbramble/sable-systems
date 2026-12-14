import { expect, type Page } from '@playwright/test';

import { SupportRecovery } from './support-recovery';
import { SupportMessage } from './support-message';
import { SessionControls } from './session-controls';

// Reload and recovery checks read one incident instead of the whole history.
export const INCIDENT_READ = '**/api/incidents?incidentId=*';

export class SupportPage {
  readonly recovery: SupportRecovery;
  readonly session: SessionControls;
  constructor(private readonly page: Page) {
    this.recovery = new SupportRecovery(page);
    this.session = new SessionControls(page);
  }

  async goto() {
    return this.page.goto('/support');
  }

  get ordersLink() {
    return this.page
      .getByRole('navigation', { name: 'Account navigation' })
      .getByRole('link', { name: 'Order history', exact: true });
  }

  get loadingMessage() {
    return this.page.getByText('VERIFYING DISTRIBUTION CREDENTIALS', {
      exact: true,
    });
  }

  get loadingErrorMessage() {
    return this.loadingError.locator('p');
  }

  get runtimeStatus() {
    return this.page.getByRole('status', { name: 'Model connection' });
  }

  get navigationTrigger() {
    return this.page.getByRole('button', {
      name: 'Open navigation',
      exact: true,
    });
  }

  get navigationDrawer() {
    return this.page.getByRole('dialog', {
      name: 'Support navigation',
      exact: true,
    });
  }

  async desktopNavigationContainsFocus() {
    return this.page
      .locator('.sidebar--desktop')
      .evaluate((element) => element.contains(document.activeElement));
  }

  get closeNavigationButton() {
    return this.navigationDrawer.getByRole('button', {
      name: 'Close navigation',
      exact: true,
    });
  }

  get navigationHome() {
    return this.navigationDrawer.getByRole('link', {
      name: 'SABLE home',
      exact: true,
    });
  }

  async openNavigation() {
    await this.navigationTrigger.click();
  }

  async navigationContainsFocus() {
    return this.navigationDrawer.evaluate((element) =>
      element.contains(document.activeElement),
    );
  }

  async tryFocusingBackgroundComposer() {
    await this.page
      .getByRole('textbox', { name: 'Message COV-E', includeHidden: true })
      .evaluate((element) => element.focus());
  }

  async recordChatScrolling() {
    await this.page.addInitScript(() => {
      const observed = window as typeof window & {
        chatScrollBehaviors: (ScrollBehavior | undefined)[];
      };
      observed.chatScrollBehaviors = [];
      const original = Object.getOwnPropertyDescriptor(
        Element.prototype,
        'scrollIntoView',
      )!.value as Element['scrollIntoView'];
      Element.prototype.scrollIntoView = function (options) {
        if (this.parentElement?.classList.contains('message-stream')) {
          observed.chatScrollBehaviors.push(
            typeof options === 'object' ? options.behavior : undefined,
          );
        }
        original.call(this, options);
      };
    });
  }

  async chatScrollBehaviors() {
    return this.page.evaluate(
      () =>
        (
          window as typeof window & {
            chatScrollBehaviors: (ScrollBehavior | undefined)[];
          }
        ).chatScrollBehaviors,
    );
  }

  get loadingError() {
    return this.page.getByRole('alert');
  }

  get retryLoadingButton() {
    return this.page.getByRole('button', {
      name: 'Retry support',
      exact: true,
    });
  }

  get startOverButton() {
    return this.page.getByRole('button', { name: 'Start over', exact: true });
  }

  async retryLoading() {
    await this.retryLoadingButton.click();
  }

  get signedInUser() {
    return this.session.signOutButton;
  }

  get emptyHistory() {
    return this.page.getByText('No open incidents.', { exact: true });
  }

  get incidents() {
    return this.page.getByRole('navigation', {
      name: 'Open service incidents',
    });
  }

  get messageEntries() {
    return this.page.getByRole('article');
  }

  get messages() {
    return this.messageEntries.locator('.message-bubble');
  }

  get customerText() {
    return this.page.locator('.chat-message--user .message-bubble p');
  }

  get messageAuthors() {
    return this.messageEntries.locator('.chat-message__meta strong');
  }

  get messageTimes() {
    return this.messageEntries.locator('time');
  }

  get dateDividers() {
    return this.page.getByLabel('Conversation date', { exact: true });
  }

  messageContaining(text: string) {
    return new SupportMessage(this.messages.filter({ hasText: text }));
  }

  get requestError() {
    return this.page.getByRole('alert');
  }

  get messageInput() {
    return this.page.getByRole('textbox', { name: 'Message COV-E' });
  }

  // The visually hidden region that announces replies, separate from the
  // labeled model connection status.
  get announcement() {
    return this.page.locator('output:not([aria-label])');
  }

  get responding() {
    return this.page
      .getByRole('status')
      .filter({ hasText: 'COV-E is responding' });
  }

  get messageStage() {
    return this.page.locator('.message-stage');
  }

  get sendButton() {
    return this.page.getByRole('button', { name: 'Send message', exact: true });
  }

  get newIncidentButton() {
    return this.page.getByRole('button', {
      name: 'New service incident',
      exact: true,
    });
  }

  get selectedIncident() {
    return this.incidents.locator('[aria-current="page"]');
  }

  get topics() {
    return this.page.locator('.topic-list').getByRole('button');
  }

  get deletionError() {
    return this.page
      .getByRole('alert')
      .filter({ hasText: 'Incident not deleted' });
  }

  get retryMessageButton() {
    return this.page.getByRole('button', {
      name: 'Retry message',
      exact: true,
    });
  }

  deleteButton(title: string) {
    return this.incidents.getByRole('button', {
      name: `Delete ${title}`,
      exact: true,
    });
  }

  async submitMessage(content: string) {
    await this.messageInput.fill(content);
    await this.sendButton.click();
  }

  async confirmDeletion(title: string) {
    const handled = this.page
      .waitForEvent('dialog')
      .then((dialog) => dialog.accept());
    await this.deleteButton(title).click();
    await handled;
  }

  get incidentTitles() {
    return this.incidents.getByRole('button').locator('strong');
  }

  get incidentSearch() {
    return this.page.getByRole('searchbox', {
      name: 'Search service incidents',
    });
  }

  incident(title: string) {
    return this.incidents.getByRole('button').filter({
      has: this.page.getByText(title, { exact: true }),
    });
  }

  async startIncident() {
    await this.newIncidentButton.click();
  }

  async sendMessage(content: string) {
    const response = this.page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/chat' &&
        response.request().method() === 'POST',
    );
    await this.submitMessage(content);
    return response;
  }

  async retryMessage() {
    const response = this.page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/chat' &&
        response.request().method() === 'POST',
    );
    await this.retryMessageButton.click();
    return response;
  }

  // The composer renders only after account details and incidents load (in
  // both desktop and mobile layouts), and the model badge reads ONLINE or
  // OFFLINE after the first status check; the mobile layout hides the badge,
  // so include hidden elements. Waiting for both keeps a reload from
  // cancelling requests the server is still answering.
  async waitUntilSettled() {
    await expect(this.messageInput).toBeVisible();
    await expect(
      this.page.getByRole('status', {
        name: 'Model connection',
        includeHidden: true,
      }),
    ).toHaveText(/\/\/ (?:ONLINE|OFFLINE)$/);
  }

  async reload() {
    await this.waitUntilSettled();
    await this.page.reload();
  }

  async title() {
    return this.page.title();
  }

  async openIncident(title: string) {
    await this.incident(title).click();
  }

  async searchIncidents(query: string) {
    await this.incidentSearch.fill(query);
  }

  async clearIncidentSearch() {
    await this.incidentSearch.clear();
  }

  async deleteIncident(title: string, decision: 'cancel' | 'confirm') {
    // Register both listeners before clicking; native dialogs block page code
    // until handled, and a confirmed deletion may respond immediately.
    const dialogHandled = this.page
      .waitForEvent('dialog')
      .then(async (dialog) => {
        const prompt = { type: dialog.type(), message: dialog.message() };
        if (decision === 'confirm') await dialog.accept();
        else await dialog.dismiss();
        return prompt;
      });
    const response =
      decision === 'confirm'
        ? this.page.waitForResponse(
            (response) =>
              new URL(response.url()).pathname === '/api/incidents' &&
              response.request().method() === 'DELETE',
          )
        : Promise.resolve(null);
    const [prompt, deletionResponse] = await Promise.all([
      dialogHandled,
      response,
      this.deleteButton(title).click(),
    ]);
    return { prompt, response: deletionResponse };
  }
}
