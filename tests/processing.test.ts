import { describe, expect, it } from 'vitest';
import { normalizeIdentifier, processDatasets } from '../lib/importer';
import { toCsv } from '../lib/exports';

const equipment = `id,sensorId,name,category,location,installationDate,usageHours,lastMaintenanceDate,status,manufacturer
 eq-001 ,sns_101,Air Handler,HVAC systems,Rooftop,2020-01-01,1000,2026-09-01,operational,Carrier`;
const maintenance = `id,equipmentId,faultType,description,reportedDate,severity,downtimeHours,contractorName,status
MT1,EQ001, overheating ,Hot,2026-11-01,high,2,Apex,open
MT1,EQ001, overheating ,Hot,2026-11-01,high,2,Apex,open
MT2,EQ999,Leak,Unknown,2026-11-02,low,1,Apex,open
MT3,EQ001,Leak,Negative,2026-11-03,low,-1,Apex,open`;
const sensors = `id,sensorId,timestamp,temperature,vibration,usageHours
RD1,SNS101,2026-11-01T00:00:00Z,,2.1,1000
RD2,SNS999,2026-11-01T00:00:00Z,25,2.1,1000`;

describe('data processing pipeline', () => {
  it('normalizes identifiers without fuzzy matching', () => expect(normalizeIdentifier(' sns_101 ')).toBe('SNS101'));
  it('cleans, maps and preserves missing optional measurements', () => { const result = processDatasets({ equipment, maintenance, sensors }); expect(result.equipment[0].id).toBe('EQ001'); expect(result.equipment[0].category).toBe('HVAC System'); expect(result.readings[0].equipmentId).toBe('EQ001'); expect(result.readings[0].temperature).toBeNull() });
  it('detects duplicates and rejects invalid/unresolved records', () => { const result = processDatasets({ equipment, maintenance, sensors }); expect(result.stats.duplicatesRemoved).toBe(1); expect(result.stats.unresolvedIdentifiers).toBe(2); expect(result.stats.invalidRows).toBeGreaterThanOrEqual(3); expect(result.issues.some((x) => x.actionTaken.includes('Quarantined'))).toBe(true) });
  it('rejects conflicting sensor mappings', () => { const conflicting = `${equipment}\nEQ002,SNS101,Fan,Ventilation System,Floor 1,2021-01-01,10,,Operational,Acme`; const result = processDatasets({ equipment: conflicting, maintenance: maintenance.split('\n')[0], sensors: sensors.split('\n')[0] }); expect(result.equipment).toHaveLength(1); expect(result.issues.some((x) => x.issue.includes('more than one'))).toBe(true) });
  it('exports quoted CSV data', () => { const csv = toCsv([{ id: 'EQ001', name: 'Pump, Main' }]); expect(csv).toContain('"Pump, Main"'); expect(csv).toContain('"id"') });
});
