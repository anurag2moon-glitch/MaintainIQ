import Papa from 'papaparse';
import { isValid, parseISO } from 'date-fns';
import { z } from 'zod';
import { categories } from './constants';
import { equipmentStatuses, severities, ticketStatuses, type DatasetKind, type Equipment, type ProcessedDatasets, type QualityIssue, type Reading, type Ticket } from './types';

type RawRow = Record<string, string>;
const cleanText = (value: unknown) => String(value ?? '').trim().replace(/\s+/g, ' ');
export const normalizeIdentifier = (value: unknown) => cleanText(value).toUpperCase().replace(/[^A-Z0-9]/g, '');
export const titleCase = (value: unknown) => cleanText(value).toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const parseDate = (value: unknown) => { const text = cleanText(value); return text && isValid(parseISO(text)) ? parseISO(text).toISOString().slice(0, 10) : null };
const parseTimestamp = (value: unknown) => { const date = parseISO(cleanText(value)); return isValid(date) ? date.toISOString() : null };
const optionalNumber = (value: unknown) => { const text = cleanText(value); if (!text) return null; const number = Number(text); return Number.isFinite(number) ? number : undefined };
const requiredNumber = (value: unknown) => { const number = Number(cleanText(value)); return Number.isFinite(number) ? number : undefined };

const categoryMap: Record<string, string> = {
  hvac: 'HVAC System', 'hvac system': 'HVAC System', 'hvac systems': 'HVAC System',
  elevator: 'Elevator', elevators: 'Elevator', 'water pump': 'Water Pump', 'water pumps': 'Water Pump',
  generator: 'Generator', generators: 'Generator', 'electrical panel': 'Electrical Panel', 'electrical panels': 'Electrical Panel',
  'air compressor': 'Air Compressor', 'air compressors': 'Air Compressor',
  'fire safety system': 'Fire Safety System', 'fire safety systems': 'Fire Safety System',
  'ventilation system': 'Ventilation System', 'ventilation systems': 'Ventilation System',
};
const normalizeCategory = (value: unknown) => categoryMap[cleanText(value).toLowerCase()] ?? titleCase(value);
const normalizeChoice = <T extends readonly string[]>(value: unknown, choices: T) => choices.find((x) => x.toLowerCase() === cleanText(value).toLowerCase());

export const equipmentSchema = z.object({
  id: z.string().min(1), sensorId: z.string().nullable(), name: z.string().min(1),
  category: z.enum(categories), location: z.string().min(1), installationDate: z.string(),
  usageHours: z.number().nonnegative(), lastMaintenanceDate: z.string().nullable(),
  status: z.enum(equipmentStatuses), manufacturer: z.string(), createdAt: z.string(), updatedAt: z.string(),
});
export const ticketSchema = z.object({
  id: z.string().min(1), equipmentId: z.string().min(1), faultType: z.string().min(1),
  description: z.string(), reportedDate: z.string(), severity: z.enum(severities),
  downtimeHours: z.number().nonnegative(), contractorName: z.string(), contractorVisitDate: z.string().nullable(),
  status: z.enum(ticketStatuses), repairCost: z.number().nonnegative(), resolutionNotes: z.string(), createdAt: z.string(), updatedAt: z.string(),
});
export const readingSchema = z.object({
  id: z.string().min(1), sensorId: z.string().min(1), equipmentId: z.string().min(1),
  temperature: z.number().nullable(), vibration: z.number().nullable(), usageHours: z.number().nonnegative().nullable(), timestamp: z.string(),
});

function parse(text: string) {
  const parsed = Papa.parse<RawRow>(text.replace(/^\uFEFF/, ''), { header: true, skipEmptyLines: 'greedy', transformHeader: (h) => h.trim() });
  return { rows: parsed.data, parseErrors: parsed.errors };
}

function issue(importId: string, sourceFile: string, rowNumber: number, field: string, problem: string, actionTaken: string, rejectedRow?: RawRow): QualityIssue {
  return { id: `${importId}-${sourceFile}-${rowNumber}-${field}-${Math.random().toString(36).slice(2, 7)}`, importId, sourceFile, rowNumber, field, issue: problem, actionTaken, rejectedRow };
}

export function processDatasets(texts: { equipment: string; maintenance: string; sensors: string }, names = { equipment: 'equipment.csv', maintenance: 'maintenance.csv', sensors: 'sensors.csv' }): ProcessedDatasets {
  const importId = `IMP-${Date.now()}`; const issues: QualityIssue[] = [];
  let totalRows = 0, duplicatesRemoved = 0, missingValues = 0, invalidRows = 0, mappedIdentifiers = 0, unresolvedIdentifiers = 0;
  const now = new Date().toISOString();
  const equipment: Equipment[] = []; const equipmentById = new Map<string, Equipment>(); const sensorToEquipment = new Map<string, string>();

  const eqParsed = parse(texts.equipment); totalRows += eqParsed.rows.length;
  eqParsed.parseErrors.forEach((e) => issues.push(issue(importId, names.equipment, (e.row ?? 0) + 2, 'CSV', e.message, 'Rejected malformed row')));
  for (const [index, raw] of eqParsed.rows.entries()) {
    const row = index + 2; const id = normalizeIdentifier(raw.id); const sensorId = raw.sensorId ? normalizeIdentifier(raw.sensorId) : null;
    const usageHours = requiredNumber(raw.usageHours); const installationDate = parseDate(raw.installationDate);
    const lastMaintenanceDate = raw.lastMaintenanceDate ? parseDate(raw.lastMaintenanceDate) : null;
    const status = normalizeChoice(raw.status || 'Operational', equipmentStatuses); const category = normalizeCategory(raw.category);
    const missing = [['id', id], ['name', cleanText(raw.name)], ['category', cleanText(raw.category)], ['location', cleanText(raw.location)]].find(([, v]) => !v);
    if (missing) { missingValues++; invalidRows++; issues.push(issue(importId, names.equipment, row, missing[0], 'Required value missing', 'Rejected row', raw)); continue }
    if (usageHours === undefined || usageHours < 0 || !installationDate || !status || !categories.includes(category as never) || (raw.lastMaintenanceDate && !lastMaintenanceDate)) {
      invalidRows++; issues.push(issue(importId, names.equipment, row, 'validation', 'Invalid numeric value, date, category, or status', 'Rejected row', raw)); continue;
    }
    if (equipmentById.has(id)) { duplicatesRemoved++; issues.push(issue(importId, names.equipment, row, 'id', 'Duplicate or conflicting normalized equipment identifier', 'Kept first record', raw)); continue }
    if (sensorId && sensorToEquipment.has(sensorId)) { invalidRows++; issues.push(issue(importId, names.equipment, row, 'sensorId', 'Sensor identifier maps to more than one equipment asset', 'Rejected conflicting mapping', raw)); continue }
    const record = equipmentSchema.parse({ id, sensorId, name: titleCase(raw.name), category, location: titleCase(raw.location), installationDate, usageHours,
      lastMaintenanceDate, status, manufacturer: titleCase(raw.manufacturer || 'Unknown'), createdAt: now, updatedAt: now });
    equipment.push(record); equipmentById.set(id, record); if (sensorId) sensorToEquipment.set(sensorId, id);
  }

  const tickets: Ticket[] = []; const ticketKeys = new Set<string>(); const mtParsed = parse(texts.maintenance); totalRows += mtParsed.rows.length;
  for (const [index, raw] of mtParsed.rows.entries()) {
    const row = index + 2; const id = normalizeIdentifier(raw.id); const equipmentId = normalizeIdentifier(raw.equipmentId);
    const reportedDate = parseDate(raw.reportedDate); const visitDate = raw.contractorVisitDate ? parseDate(raw.contractorVisitDate) : null;
    const downtimeHours = requiredNumber(raw.downtimeHours); const repairCost = raw.repairCost ? requiredNumber(raw.repairCost) : 0;
    const severity = normalizeChoice(raw.severity, severities); const status = normalizeChoice(raw.status, ticketStatuses);
    if (!id || !equipmentId || !cleanText(raw.faultType) || !reportedDate) { missingValues++; invalidRows++; issues.push(issue(importId, names.maintenance, row, 'required', 'Required identifier, fault type, or valid date missing', 'Rejected row', raw)); continue }
    if (!equipmentById.has(equipmentId)) { unresolvedIdentifiers++; invalidRows++; issues.push(issue(importId, names.maintenance, row, 'equipmentId', `Unknown equipment identifier ${equipmentId}`, 'Quarantined unresolved row', raw)); continue }
    if (downtimeHours === undefined || downtimeHours < 0 || repairCost === undefined || repairCost < 0 || !severity || !status || (raw.contractorVisitDate && !visitDate)) {
      invalidRows++; issues.push(issue(importId, names.maintenance, row, 'validation', 'Invalid numeric value, date, severity, or status', 'Rejected row', raw)); continue }
    const key = `${id}|${equipmentId}|${reportedDate}|${titleCase(raw.faultType)}`;
    if (ticketKeys.has(key)) { duplicatesRemoved++; issues.push(issue(importId, names.maintenance, row, 'id', 'Exact duplicate maintenance record', 'Removed duplicate', raw)); continue }
    ticketKeys.add(key); tickets.push(ticketSchema.parse({ id, equipmentId, faultType: titleCase(raw.faultType), description: cleanText(raw.description), reportedDate, severity,
      downtimeHours, contractorName: titleCase(raw.contractorName || 'Unassigned'), contractorVisitDate: visitDate, status, repairCost,
      resolutionNotes: cleanText(raw.resolutionNotes), createdAt: now, updatedAt: now }));
  }

  const readings: Reading[] = []; const readingKeys = new Set<string>(); const snParsed = parse(texts.sensors); totalRows += snParsed.rows.length;
  for (const [index, raw] of snParsed.rows.entries()) {
    const row = index + 2; const id = normalizeIdentifier(raw.id); const sensorId = normalizeIdentifier(raw.sensorId); const timestamp = parseTimestamp(raw.timestamp);
    const temperature = optionalNumber(raw.temperature); const vibration = optionalNumber(raw.vibration); const usageHours = optionalNumber(raw.usageHours);
    if (!id || !sensorId || !timestamp) { missingValues++; invalidRows++; issues.push(issue(importId, names.sensors, row, 'required', 'Required reading ID, sensor ID, or valid timestamp missing', 'Rejected row', raw)); continue }
    const equipmentId = sensorToEquipment.get(sensorId);
    if (!equipmentId) { unresolvedIdentifiers++; invalidRows++; issues.push(issue(importId, names.sensors, row, 'sensorId', `Unknown sensor identifier ${sensorId}`, 'Quarantined unresolved row', raw)); continue }
    if (temperature === undefined || vibration === undefined || usageHours === undefined || (usageHours !== null && usageHours < 0)) {
      invalidRows++; issues.push(issue(importId, names.sensors, row, 'measurement', 'Invalid numeric sensor measurement', 'Rejected row', raw)); continue }
    if (temperature === null || vibration === null || usageHours === null) { missingValues++; issues.push(issue(importId, names.sensors, row, 'measurement', 'Optional measurement unavailable', 'Preserved as null')); }
    const key = `${sensorId}|${timestamp}|${temperature}|${vibration}|${usageHours}`;
    if (readingKeys.has(key)) { duplicatesRemoved++; issues.push(issue(importId, names.sensors, row, 'timestamp', 'Exact duplicate sensor reading', 'Removed duplicate', raw)); continue }
    readingKeys.add(key); readings.push(readingSchema.parse({ id, sensorId, equipmentId, temperature, vibration, usageHours, timestamp })); mappedIdentifiers++;
  }

  return { equipment, tickets, readings, issues, stats: { totalRows, validRows: equipment.length + tickets.length + readings.length,
    duplicatesRemoved, missingValues, invalidRows, mappedIdentifiers, unresolvedIdentifiers } };
}

export function parseCsv(text: string, kind: DatasetKind) {
  const { rows } = parse(text); const required = kind === 'equipment' ? ['id', 'name', 'category', 'location'] : kind === 'maintenance' ? ['id', 'equipmentId', 'faultType', 'reportedDate'] : ['id', 'sensorId', 'timestamp'];
  return { rows, total: rows.length, missingColumns: required.filter((column) => !rows.length || !(column in rows[0])), preview: rows.slice(0, 5) };
}
