import { TriageApiClient } from './mockApi';
import { TriageRepository } from './triageRepository';

export type SyncQueueState = 'idle' | 'syncing' | 'error';

export interface SyncQueueCallbacks {
  onStateChange?: (state: SyncQueueState) => void;
  onPendingCountChange?: (count: number) => void;
  onRecordSynced?: (id: string) => void;
  onRecordFailed?: (id: string, error: Error) => void;
}

export class SyncQueue {
  private processing = false;
  private callbacks: SyncQueueCallbacks = {};
  private state: SyncQueueState = 'idle';

  constructor(
    private readonly repository: TriageRepository,
    private readonly apiClient: TriageApiClient,
  ) {}

  setCallbacks(callbacks: SyncQueueCallbacks): void {
    this.callbacks = callbacks;
  }

  getState(): SyncQueueState {
    return this.state;
  }

  isProcessing(): boolean {
    return this.processing;
  }

  private setState(state: SyncQueueState): void {
    this.state = state;
    this.callbacks.onStateChange?.(state);
  }

  private async refreshPendingCount(): Promise<void> {
    const count = await this.repository.getPendingCount();
    this.callbacks.onPendingCountChange?.(count);
  }

  async processQueue(): Promise<void> {
    if (this.processing) {
      return;
    }

    this.processing = true;
    this.setState('syncing');

    try {
      const pending = await this.repository.getPendingRecords();
      await this.refreshPendingCount();

      if (pending.length === 0) {
        this.setState('idle');
        return;
      }

      let hadFailure = false;

      for (const record of pending) {
        try {
          await this.apiClient.postTriage(record);
          const syncedAt = new Date().toISOString();
          await this.repository.markSynced(record.id, syncedAt);
          this.callbacks.onRecordSynced?.(record.id);
        } catch (error) {
          hadFailure = true;
          const err = error instanceof Error ? error : new Error('Sync failed');
          this.callbacks.onRecordFailed?.(record.id, err);
        }
      }

      await this.refreshPendingCount();
      this.setState(hadFailure ? 'error' : 'idle');
    } finally {
      this.processing = false;
    }
  }
}
