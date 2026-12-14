import type { Page } from '@playwright/test';

export class SupportRecovery {
  constructor(private readonly root: Page) {}

  get reloadConversation() {
    return this.root.getByRole('button', {
      name: 'Reload conversation',
      exact: true,
    });
  }

  get checkSaved() {
    return this.root.getByRole('button', {
      name: 'Check saved conversation',
      exact: true,
    });
  }

  get discard() {
    return this.root.getByRole('button', {
      name: 'Discard unsent message',
      exact: true,
    });
  }

  get useUnsent() {
    return this.root.getByRole('button', {
      name: 'Use unsent message',
      exact: true,
    });
  }

  get useInNewIncident() {
    return this.root.getByRole('button', {
      name: 'Use message in a new incident',
      exact: true,
    });
  }

  get deleted() {
    return this.root.getByText('Incident deleted', { exact: true });
  }

  get interrupted() {
    return this.root.getByText('Support request interrupted', { exact: true });
  }

  get unconfirmed() {
    return this.root.getByText('Save unconfirmed', { exact: true });
  }

  get notSaved() {
    return this.root.getByText('Not saved', { exact: true });
  }

  get pending() {
    return this.root.getByText('Pending', { exact: true });
  }
}
