import { getDatabase } from './database';
import { generateId } from '../utils/id';
import {
  SyncStatus,
  TriageInput,
  TriageRecord,
} from '../types/triage';

type TriageRow = {
  id: string;
  patient_name: string;
  condition_description: string;
  priority_level: number;
  status: string;
  sync_status: string;
  created_at: string;
  synced_at: string | null;
};

function mapRow(row: TriageRow): TriageRecord {
  return {
    id: row.id,
    patientName: row.patient_name,
    conditionDescription: row.condition_description,
    priorityLevel: row.priority_level as TriageRecord['priorityLevel'],
    status: row.status as TriageRecord['status'],
    syncStatus: row.sync_status as SyncStatus,
    createdAt: row.created_at,
    syncedAt: row.synced_at,
  };
}

export interface TriageRepository {
  saveTriage(input: TriageInput): Promise<TriageRecord>;
  getPendingRecords(): Promise<TriageRecord[]>;
  markSynced(id: string, syncedAt: string): Promise<void>;
  getPendingCount(): Promise<number>;
  getAllRecords(): Promise<TriageRecord[]>;
}

export function createTriageRepository(): TriageRepository {
  return {
    async saveTriage(input: TriageInput): Promise<TriageRecord> {
      const db = await getDatabase();
      const record: TriageRecord = {
        id: generateId(),
        patientName: input.patientName.trim(),
        conditionDescription: input.conditionDescription.trim(),
        priorityLevel: input.priorityLevel,
        status: input.status,
        syncStatus: 'pending',
        createdAt: new Date().toISOString(),
        syncedAt: null,
      };

      await db.runAsync(
        `INSERT INTO triage_records (
          id, patient_name, condition_description, priority_level,
          status, sync_status, created_at, synced_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        record.id,
        record.patientName,
        record.conditionDescription,
        record.priorityLevel,
        record.status,
        record.syncStatus,
        record.createdAt,
        record.syncedAt,
      );

      return record;
    },

    async getPendingRecords(): Promise<TriageRecord[]> {
      const db = await getDatabase();
      const rows = await db.getAllAsync<TriageRow>(
        `SELECT * FROM triage_records
         WHERE sync_status = 'pending'
         ORDER BY priority_level ASC, created_at ASC`,
      );
      return rows.map(mapRow);
    },

    async markSynced(id: string, syncedAt: string): Promise<void> {
      const db = await getDatabase();
      await db.runAsync(
        `UPDATE triage_records
         SET sync_status = 'synced', synced_at = ?
         WHERE id = ?`,
        syncedAt,
        id,
      );
    },

    async getPendingCount(): Promise<number> {
      const db = await getDatabase();
      const result = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM triage_records WHERE sync_status = 'pending'`,
      );
      return result?.count ?? 0;
    },

    async getAllRecords(): Promise<TriageRecord[]> {
      const db = await getDatabase();
      const rows = await db.getAllAsync<TriageRow>(
        `SELECT * FROM triage_records ORDER BY created_at DESC`,
      );
      return rows.map(mapRow);
    },
  };
}

export const triageRepository = createTriageRepository();
