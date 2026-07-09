import { create } from 'zustand';
import { initDatabase } from '../services/database';
import { defaultMockApiClient } from '../services/mockApi';
import { networkMonitor } from '../services/networkMonitor';
import { SyncQueue, SyncQueueState } from '../services/syncQueue';
import { triageRepository } from '../services/triageRepository';
import {
  TriageInput,
  TriageRecord,
  TriageStatus,
  PriorityLevel,
} from '../types/triage';
import { validateTriageInput } from '../utils/validation';

const syncQueue = new SyncQueue(triageRepository, defaultMockApiClient);

interface TriageStore {
  initialized: boolean;
  isOnline: boolean;
  syncState: SyncQueueState;
  pendingCount: number;
  records: TriageRecord[];
  patientName: string;
  conditionDescription: string;
  priorityLevel: PriorityLevel | null;
  status: TriageStatus | null;
  validationErrors: string[];
  submitMessage: string | null;
  initialize: () => Promise<void>;
  setPatientName: (value: string) => void;
  setConditionDescription: (value: string) => void;
  setPriorityLevel: (value: PriorityLevel) => void;
  setStatus: (value: TriageStatus) => void;
  submitTriage: () => Promise<void>;
  refreshRecords: () => Promise<void>;
  triggerSync: () => Promise<void>;
}

export const useTriageStore = create<TriageStore>((set, get) => ({
  initialized: false,
  isOnline: true,
  syncState: 'idle',
  pendingCount: 0,
  records: [],
  patientName: '',
  conditionDescription: '',
  priorityLevel: null,
  status: null,
  validationErrors: [],
  submitMessage: null,

  initialize: async () => {
    if (get().initialized) {
      return;
    }

    await initDatabase();

    syncQueue.setCallbacks({
      onStateChange: (syncState) => set({ syncState }),
      onPendingCountChange: (pendingCount) => set({ pendingCount }),
      onRecordSynced: () => {
        void get().refreshRecords();
      },
      onRecordFailed: () => {
        void get().refreshRecords();
      },
    });

    const online = await networkMonitor.isOnline();
    set({ isOnline: online, initialized: true });

    networkMonitor.subscribe(
      () => {
        set({ isOnline: true });
        void get().triggerSync();
      },
      () => set({ isOnline: false }),
    );

    await get().refreshRecords();

    if (online) {
      void get().triggerSync();
    }
  },

  setPatientName: (value) => set({ patientName: value, validationErrors: [] }),
  setConditionDescription: (value) =>
    set({ conditionDescription: value, validationErrors: [] }),
  setPriorityLevel: (value) => set({ priorityLevel: value, validationErrors: [] }),
  setStatus: (value) => set({ status: value, validationErrors: [] }),

  submitTriage: async () => {
    const { patientName, conditionDescription, priorityLevel, status } = get();

    const input: Partial<TriageInput> = {
      patientName,
      conditionDescription,
      priorityLevel: priorityLevel ?? undefined,
      status: status ?? undefined,
    };

    const validationErrors = validateTriageInput(input);
    if (validationErrors.length > 0) {
      set({ validationErrors, submitMessage: null });
      return;
    }

    await triageRepository.saveTriage(input as TriageInput);

    set({
      patientName: '',
      conditionDescription: '',
      priorityLevel: null,
      status: null,
      validationErrors: [],
      submitMessage: get().isOnline
        ? 'Saved. Syncing…'
        : 'Saved offline. Will sync when online.',
    });

    await get().refreshRecords();

    if (get().isOnline) {
      void get().triggerSync();
    }
  },

  refreshRecords: async () => {
    const records = await triageRepository.getAllRecords();
    const pendingCount = await triageRepository.getPendingCount();
    set({ records, pendingCount });
  },

  triggerSync: async () => {
    if (!(await networkMonitor.isOnline())) {
      return;
    }
    await syncQueue.processQueue();
    await get().refreshRecords();
  },
}));
