export const equipmentStatuses = ['Operational', 'Attention', 'Offline'] as const;
export const ticketStatuses = ['Open', 'In Progress', 'Resolved'] as const;
export const severities = ['Low', 'Medium', 'High', 'Critical'] as const;
export const priorityLevels = ['Critical', 'High', 'Medium', 'Low'] as const;

export type EquipmentStatus = (typeof equipmentStatuses)[number];
export type TicketStatus = (typeof ticketStatuses)[number];
export type Severity = (typeof severities)[number];
export type PriorityLevel = (typeof priorityLevels)[number];

export interface Equipment {
  id: string;
  sensorId: string | null;
  name: string;
  category: string;
  location: string;
  installationDate: string;
  usageHours: number;
  lastMaintenanceDate: string | null;
  status: EquipmentStatus;
  manufacturer: string;
  createdAt: string;
  updatedAt: string;
}

export interface Ticket {
  id: string;
  equipmentId: string;
  faultType: string;
  description: string;
  reportedDate: string;
  severity: Severity;
  downtimeHours: number;
  contractorName: string;
  contractorVisitDate: string | null;
  status: TicketStatus;
  repairCost: number;
  resolutionNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reading {
  id: string;
  sensorId: string;
  equipmentId: string;
  temperature: number | null;
  vibration: number | null;
  usageHours: number | null;
  timestamp: string;
}

export interface ImportLog {
  id: string;
  fileName: string;
  importDate: string;
  totalRows: number;
  validRows: number;
  duplicatesRemoved: number;
  missingValues: number;
  invalidRows: number;
  mappedIdentifiers: number;
  unresolvedIdentifiers: number;
}

export interface QualityIssue {
  id: string;
  importId: string;
  sourceFile: string;
  rowNumber: number;
  field: string;
  issue: string;
  actionTaken: string;
  rejectedRow?: Record<string, unknown>;
}

export interface SensorThreshold { temperature: number; vibration: number; usageInterval: number }
export interface AppSettings {
  maintenanceIntervalDays: number;
  sensorThresholds: Record<string, SensorThreshold>;
}

export interface ScoreBreakdown {
  repeatFaults: number;
  downtime: number;
  sensorAnomalies: number;
  usage: number;
  overdueMaintenance: number;
}

export interface PriorityResult {
  equipment: Equipment;
  score: number;
  level: PriorityLevel;
  breakdown: ScoreBreakdown;
  repeatFaults: number;
  repeatOccurrences: number;
  downtime: number;
  anomalies: number;
  overdue: boolean | null;
  hoursSinceMaintenance: number | null;
  reasons: string[];
  recommendedActions: string[];
  action: string;
  evidenceRecordIds: string[];
  dataQualityWarnings: string[];
}

export type DatasetKind = 'equipment' | 'maintenance' | 'sensors';
export interface ProcessingStats {
  totalRows: number;
  validRows: number;
  duplicatesRemoved: number;
  missingValues: number;
  invalidRows: number;
  mappedIdentifiers: number;
  unresolvedIdentifiers: number;
}
export interface ProcessedDatasets {
  equipment: Equipment[];
  tickets: Ticket[];
  readings: Reading[];
  issues: QualityIssue[];
  stats: ProcessingStats;
}
