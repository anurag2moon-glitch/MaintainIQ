'use client';

import Dexie, { type Table } from 'dexie';
import { z } from 'zod';
import type { Equipment, ImportLog, QualityIssue, Reading, Ticket } from './types';

export interface SettingRecord { key: string; value: unknown }
export interface DatabaseBackup {
  version: number;
  exportedAt: string;
  equipment: Equipment[];
  tickets: Ticket[];
  readings: Reading[];
  importLogs: ImportLog[];
  qualityIssues: QualityIssue[];
  settings: SettingRecord[];
}

const backupSchema = z.object({
  version: z.number(), exportedAt: z.string(), equipment: z.array(z.any()),
  tickets: z.array(z.any()), readings: z.array(z.any()), importLogs: z.array(z.any()),
  qualityIssues: z.array(z.any()), settings: z.array(z.object({ key: z.string(), value: z.unknown() })),
});

export class MaintenIQDatabase extends Dexie {
  equipment!: Table<Equipment, string>;
  tickets!: Table<Ticket, string>;
  readings!: Table<Reading, string>;
  importLogs!: Table<ImportLog, string>;
  qualityIssues!: Table<QualityIssue, string>;
  settings!: Table<SettingRecord, string>;

  constructor(name = 'MaintenIQDatabase') {
    super(name);
    this.version(1).stores({
      equipment: 'id,&sensorId,category,location,status,lastMaintenanceDate',
      tickets: 'id,equipmentId,status,severity,reportedDate,contractorName',
      readings: 'id,sensorId,equipmentId,timestamp', importLogs: 'id,importDate',
      qualityIssues: 'id,importId,sourceFile', settings: 'key',
    });
    this.version(2).stores({
      equipment: 'id,&sensorId,category,location,status,lastMaintenanceDate,updatedAt',
      tickets: 'id,equipmentId,status,severity,reportedDate,contractorName,updatedAt',
      readings: 'id,sensorId,equipmentId,timestamp', importLogs: 'id,importDate',
      qualityIssues: 'id,importId,sourceFile', settings: 'key',
    });
  }

  async removeEquipment(id: string) {
    await this.transaction('rw', this.equipment, this.tickets, this.readings, async () => {
      await this.tickets.where('equipmentId').equals(id).delete();
      await this.readings.where('equipmentId').equals(id).delete();
      await this.equipment.delete(id);
    });
  }

  async backup(): Promise<DatabaseBackup> {
    return { version: 2, exportedAt: new Date().toISOString(), equipment: await this.equipment.toArray(),
      tickets: await this.tickets.toArray(), readings: await this.readings.toArray(),
      importLogs: await this.importLogs.toArray(), qualityIssues: await this.qualityIssues.toArray(),
      settings: await this.settings.toArray() };
  }

  async restore(raw: unknown) {
    const backup = backupSchema.parse(raw) as DatabaseBackup;
    await this.transaction('rw', this.tables, async () => {
      await Promise.all(this.tables.map((table) => table.clear()));
      await this.equipment.bulkPut(backup.equipment); await this.tickets.bulkPut(backup.tickets);
      await this.readings.bulkPut(backup.readings); await this.importLogs.bulkPut(backup.importLogs);
      await this.qualityIssues.bulkPut(backup.qualityIssues); await this.settings.bulkPut(backup.settings);
      await this.settings.put({ key: 'initialized', value: true });
    });
  }

  async clearAll(markInitialized = true) {
    await this.transaction('rw', this.tables, async () => {
      await Promise.all(this.tables.map((table) => table.clear()));
      if (markInitialized) await this.settings.put({ key: 'initialized', value: true });
    });
  }
}

export const db = new MaintenIQDatabase();
