export type TriageStatus = 'Pending' | 'In-Transit';
export type SyncStatus = 'pending' | 'synced';

export type PriorityLevel = 1 | 2 | 3 | 4 | 5;

export interface TriageRecord {
  id: string;
  patientName: string;
  conditionDescription: string;
  priorityLevel: PriorityLevel;
  status: TriageStatus;
  syncStatus: SyncStatus;
  createdAt: string;
  syncedAt: string | null;
}

export interface TriageInput {
  patientName: string;
  conditionDescription: string;
  priorityLevel: PriorityLevel;
  status: TriageStatus;
}

export const TRIAGE_STATUSES: TriageStatus[] = ['Pending', 'In-Transit'];
export const PRIORITY_LEVELS: PriorityLevel[] = [1, 2, 3, 4, 5];

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  1: 'Critical',
  2: 'Emergent',
  3: 'Urgent',
  4: 'Less urgent',
  5: 'Non-urgent',
};
