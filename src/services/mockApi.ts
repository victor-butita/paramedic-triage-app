import { TriageRecord } from '../types/triage';

export const API_DELAY_MS = 2000;
export const API_FAILURE_RATE = 0.3;

export class MockApiError extends Error {
  constructor(message = 'Simulated network failure') {
    super(message);
    this.name = 'MockApiError';
  }
}

export interface TriageApiClient {
  postTriage(record: TriageRecord): Promise<void>;
}

export function createMockApiClient(
  options: { delayMs?: number; failureRate?: number } = {},
): TriageApiClient {
  const delayMs = options.delayMs ?? API_DELAY_MS;
  const failureRate = options.failureRate ?? API_FAILURE_RATE;

  return {
    async postTriage(record: TriageRecord): Promise<void> {
      await new Promise((resolve) => setTimeout(resolve, delayMs));

      if (Math.random() < failureRate) {
        throw new MockApiError(`Failed to sync triage record ${record.id}`);
      }
    },
  };
}

export const defaultMockApiClient = createMockApiClient();
