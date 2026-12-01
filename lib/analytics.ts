import { format, parseISO } from 'date-fns';
import type { Equipment, PriorityResult, Reading, Ticket } from './types';

export function getAnalytics(equipment: Equipment[], tickets: Ticket[], readings: Reading[], priorities: PriorityResult[]) {
  const faultCounts = tickets.reduce<Record<string, number>>((a, t) => { a[t.faultType] = (a[t.faultType] ?? 0) + 1; return a }, {});
  const contractorCounts = tickets.filter((t) => t.contractorVisitDate).reduce<Record<string, number>>((a, t) => { a[t.contractorName] = (a[t.contractorName] ?? 0) + 1; return a }, {});
  const monthlyCounts = tickets.reduce<Record<string, number>>((a, t) => { const key = format(parseISO(t.reportedDate), 'MMM yy'); a[key] = (a[key] ?? 0) + 1; return a }, {});
  const totalDowntime = tickets.reduce((n, t) => n + t.downtimeHours, 0);
  return {
    totalEquipment: equipment.length, criticalCount: priorities.filter((p) => p.level === 'Critical').length,
    highCount: priorities.filter((p) => p.level === 'High').length, totalDowntime,
    averageDowntime: equipment.length ? totalDowntime / equipment.length : 0,
    recurringFaultAssets: priorities.filter((p) => p.repeatOccurrences > 0).length,
    priorityDistribution: ['Critical', 'High', 'Medium', 'Low'].map((name) => ({ name, value: priorities.filter((p) => p.level === name).length })),
    downtimeByEquipment: priorities.filter((p) => p.downtime > 0).slice().sort((a, b) => b.downtime - a.downtime).map((p) => ({ name: p.equipment.name, hours: p.downtime })).slice(0, 8),
    monthlyIncidents: Object.entries(monthlyCounts).map(([month, incidents]) => ({ month, incidents })),
    frequentFaults: Object.entries(faultCounts).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })),
    contractorVisits: Object.entries(contractorCounts).sort((a, b) => b[1] - a[1]).map(([name, visits]) => ({ name, visits })),
    openTickets: tickets.filter((t) => t.status === 'Open').length, resolvedTickets: tickets.filter((t) => t.status === 'Resolved').length,
    missingSensorAssets: equipment.filter((e) => !readings.some((r) => r.equipmentId === e.id)).length,
  };
}
