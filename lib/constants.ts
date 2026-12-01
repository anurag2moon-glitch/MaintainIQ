import type { AppSettings } from './types';

export const categories = [
  'HVAC System', 'Elevator', 'Water Pump', 'Generator',
  'Electrical Panel', 'Air Compressor', 'Fire Safety System', 'Ventilation System',
] as const;

export const defaultSettings: AppSettings = {
  maintenanceIntervalDays: 90,
  sensorThresholds: {
    'HVAC System': { temperature: 31, vibration: 4.8, usageInterval: 2000 },
    Elevator: { temperature: 38, vibration: 5.4, usageInterval: 2500 },
    'Water Pump': { temperature: 40, vibration: 5.8, usageInterval: 2200 },
    Generator: { temperature: 50, vibration: 6.1, usageInterval: 1500 },
    'Electrical Panel': { temperature: 47, vibration: 2.5, usageInterval: 3000 },
    'Air Compressor': { temperature: 45, vibration: 6, usageInterval: 1800 },
    'Fire Safety System': { temperature: 35, vibration: 3, usageInterval: 3000 },
    'Ventilation System': { temperature: 32, vibration: 4.5, usageInterval: 2200 },
  },
};

export const priorityColors = { Critical: '#dc2626', High: '#f59e0b', Medium: '#2563eb', Low: '#16a34a' } as const;
