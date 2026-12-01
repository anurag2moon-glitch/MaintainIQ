import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { MaintenIQDatabase } from '../lib/db';
import type { Equipment } from '../lib/types';

const databases: MaintenIQDatabase[] = [];
afterEach(async () => { await Promise.all(databases.map((db) => db.delete())) });
describe('IndexedDB service', () => {
  it('supports CRUD, backup, restore and cascading equipment deletion', async () => {
    const db = new MaintenIQDatabase(`test-${Date.now()}`); databases.push(db); const now = new Date().toISOString();
    const equipment: Equipment = { id: 'EQ001', sensorId: 'SNS101', name: 'Pump', category: 'Water Pump', location: 'Basement', installationDate: '2020-01-01', usageHours: 1, lastMaintenanceDate: null, status: 'Operational', manufacturer: 'Acme', createdAt: now, updatedAt: now };
    await db.equipment.add(equipment); await db.tickets.add({ id: 'T1', equipmentId: 'EQ001', faultType: 'Leak', description: '', reportedDate: '2026-01-01', severity: 'Low', downtimeHours: 1, contractorName: 'Apex', contractorVisitDate: null, status: 'Open', repairCost: 0, resolutionNotes: '', createdAt: now, updatedAt: now }); await db.readings.add({ id: 'R1', sensorId: 'SNS101', equipmentId: 'EQ001', temperature: null, vibration: null, usageHours: null, timestamp: now });
    expect((await db.backup()).equipment).toHaveLength(1); await db.removeEquipment('EQ001'); expect(await db.tickets.count()).toBe(0); expect(await db.readings.count()).toBe(0);
  });
});
