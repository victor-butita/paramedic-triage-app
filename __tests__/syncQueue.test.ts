import { createMockApiClient, MockApiError } from '../src/services/mockApi';
import { SyncQueue } from '../src/services/syncQueue';
import { TriageRecord } from '../src/types/triage';

function makeRecord(overrides: Partial<TriageRecord> = {}): TriageRecord {
  return {
    id: 'test-id',
    patientName: 'John Smith',
    conditionDescription: 'Difficulty breathing',
    priorityLevel: 2,
    status: 'In-Transit',
    syncStatus: 'pending',
    createdAt: '2026-07-09T10:00:00.000Z',
    syncedAt: null,
    ...overrides,
  };
}

function createMemoryRepository(initial: TriageRecord[] = []) {
  const records = new Map(initial.map((record) => [record.id, { ...record }]));

  return {
    async saveTriage() {
      throw new Error('Not implemented in test double');
    },
    async getPendingRecords() {
      return [...records.values()].filter((record) => record.syncStatus === 'pending');
    },
    async markSynced(id: string, syncedAt: string) {
      const record = records.get(id);
      if (record) {
        records.set(id, { ...record, syncStatus: 'synced', syncedAt });
      }
    },
    async getPendingCount() {
      return [...records.values()].filter((record) => record.syncStatus === 'pending').length;
    },
    async getAllRecords() {
      return [...records.values()];
    },
    records,
  };
}

describe('SyncQueue', () => {
  it('syncs pending records and marks them as synced', async () => {
    const repository = createMemoryRepository([makeRecord({ id: 'a' })]);
    const apiClient = {
      postTriage: jest.fn().mockResolvedValue(undefined),
    };
    const onRecordSynced = jest.fn();

    const queue = new SyncQueue(repository, apiClient);
    queue.setCallbacks({ onRecordSynced });

    await queue.processQueue();

    expect(apiClient.postTriage).toHaveBeenCalledTimes(1);
    expect(onRecordSynced).toHaveBeenCalledWith('a');
    expect(await repository.getPendingCount()).toBe(0);
  });

  it('leaves failed records pending for retry', async () => {
    const repository = createMemoryRepository([makeRecord({ id: 'b' })]);
    const apiClient = {
      postTriage: jest.fn().mockRejectedValue(new MockApiError()),
    };
    const onRecordFailed = jest.fn();

    const queue = new SyncQueue(repository, apiClient);
    queue.setCallbacks({ onRecordFailed });

    await queue.processQueue();

    expect(onRecordFailed).toHaveBeenCalled();
    expect(await repository.getPendingCount()).toBe(1);
    const pending = await repository.getPendingRecords();
    expect(pending[0].syncStatus).toBe('pending');
  });

  it('skips processing when a sync job is already running', async () => {
    const repository = createMemoryRepository([makeRecord({ id: 'c' })]);
    const apiClient = {
      postTriage: jest.fn(() => new Promise<void>(() => undefined)),
    };

    const queue = new SyncQueue(repository, apiClient);
    void queue.processQueue();

    await new Promise((resolve) => setTimeout(resolve, 10));
    await queue.processQueue();

    expect(apiClient.postTriage).toHaveBeenCalledTimes(1);
  });
});

describe('createMockApiClient', () => {
  it('introduces artificial delay before resolving', async () => {
    jest.useFakeTimers();
    const client = createMockApiClient({ delayMs: 2000, failureRate: 0 });

    const promise = client.postTriage(makeRecord());
    jest.advanceTimersByTime(1999);
    await Promise.resolve();

    let settled = false;
    void promise.then(() => {
      settled = true;
    });
    expect(settled).toBe(false);

    jest.advanceTimersByTime(1);
    await promise;
    jest.useRealTimers();
  });
});
