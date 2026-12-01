import { describe, expect, it } from 'vitest';
import { calculatePriorities, classifyPriority } from '../lib/priority';
import { defaultSettings } from '../lib/constants';
import type { Equipment, Reading, Ticket } from '../lib/types';

const reference = new Date('2026-12-01T00:00:00Z');
const equipment: Equipment = { id: 'EQ001', sensorId: 'SNS101', name: 'Test HVAC', category: 'HVAC System', location: 'Floor 1', installationDate: '2020-01-01', usageHours: 7000, lastMaintenanceDate: '2026-01-01', status: 'Operational', manufacturer: 'Acme', createdAt: '', updatedAt: '' };
const ticket = (id: string, downtimeHours: number): Ticket => ({ id, equipmentId: 'EQ001', faultType: 'Overheating', description: '', reportedDate: '2026-11-15', severity: 'High', downtimeHours, contractorName: 'Apex', contractorVisitDate: null, status: 'Open', repairCost: 0, resolutionNotes: '', createdAt: '', updatedAt: '' });
const reading = (id: string, timestamp: string, usageHours: number | null, temperature: number | null = 40, vibration: number | null = 7): Reading => ({ id, sensorId: 'SNS101', equipmentId: 'EQ001', temperature, vibration, usageHours, timestamp });

describe('priority scoring', () => {
  it('calculates repeated faults, downtime, anomalies, usage and overdue factors', () => { const result = calculatePriorities([equipment], [ticket('T1', 4), ticket('T2', 6)], [reading('R1', '2026-11-25T00:00:00Z', 1000), reading('R2', '2026-11-30T00:00:00Z', 3000)], defaultSettings, reference)[0]; expect(result.breakdown).toEqual({ repeatFaults: 10, downtime: 25, sensorAnomalies: 20, usage: 15, overdueMaintenance: 10 }); expect(result.score).toBe(80); expect(result.level).toBe('Critical'); expect(result.evidenceRecordIds).toContain('T1') });
  it('does not fabricate missing sensor or usage evidence', () => { const result = calculatePriorities([equipment], [], [], defaultSettings, reference)[0]; expect(result.breakdown.sensorAnomalies).toBe(0); expect(result.breakdown.usage).toBe(0); expect(result.dataQualityWarnings.join(' ')).toMatch(/No sensor|usage/i) });
  it('aggregates only tickets within the 90-day window', () => { const old = { ...ticket('OLD', 20), reportedDate: '2026-01-01' }; expect(calculatePriorities([equipment], [old], [], defaultSettings, reference)[0].downtime).toBe(0) });
  it('classifies exact boundaries', () => { expect(classifyPriority(80)).toBe('Critical'); expect(classifyPriority(60)).toBe('High'); expect(classifyPriority(30)).toBe('Medium'); expect(classifyPriority(29.9)).toBe('Low') });
});
