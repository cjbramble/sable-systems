import { expect } from '@playwright/test';

export function authorizedRecords(request: unknown): string {
  const { messages } = request as {
    messages: { role: string; content: string }[];
  };
  expect(messages[1].role).toBe('user');
  const data = JSON.parse(messages[1].content);
  expect(data.source).toBe('authorized_support_records');
  expect(typeof data.records).toBe('string');
  return data.records;
}
