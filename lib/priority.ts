import { differenceInCalendarDays, isAfter, parseISO, subDays } from 'date-fns';
import { defaultSettings } from './constants';
import type { AppSettings, Equipment, PriorityLevel, PriorityResult, Reading, ScoreBreakdown, Ticket } from './types';

export function classifyPriority(score: number): PriorityLevel {
  return score >= 80 ? 'Critical' : score >= 60 ? 'High' : score >= 30 ? 'Medium' : 'Low';
}

export function calculatePriorities(equipment: Equipment[], tickets: Ticket[], readings: Reading[], settings: AppSettings = defaultSettings, referenceDate = new Date()): PriorityResult[] {
  const ticketCutoff = subDays(referenceDate, 90); const sensorCutoff = subDays(referenceDate, 7);
  return equipment.map((asset) => {
    const recentTickets = tickets.filter((ticket) => ticket.equipmentId === asset.id && isAfter(parseISO(ticket.reportedDate), ticketCutoff) && !isAfter(parseISO(ticket.reportedDate), referenceDate));
    const faultGroups = recentTickets.reduce<Record<string, Ticket[]>>((groups, ticket) => { const key = ticket.faultType.trim().toLowerCase(); (groups[key] ??= []).push(ticket); return groups }, {});
    const recurringGroups = Object.values(faultGroups).filter((group) => group.length > 1);
    const repeatOccurrences = recurringGroups.reduce((total, group) => total + group.length - 1, 0);
    const repeatFaults = recurringGroups.reduce((total, group) => total + group.length, 0);
    const downtime = recentTickets.reduce((total, ticket) => total + ticket.downtimeHours, 0);
    const assetReadings = readings.filter((reading) => reading.equipmentId === asset.id).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    const latest = assetReadings[0]; const recentLatest = latest && isAfter(parseISO(latest.timestamp), sensorCutoff) && !isAfter(parseISO(latest.timestamp), referenceDate) ? latest : null;
    const threshold = settings.sensorThresholds[asset.category] ?? { temperature: 40, vibration: 5, usageInterval: 2000 };
    const temperatureAbnormal = Boolean(recentLatest?.temperature !== null && recentLatest?.temperature !== undefined && recentLatest.temperature > threshold.temperature);
    const vibrationAbnormal = Boolean(recentLatest?.vibration !== null && recentLatest?.vibration !== undefined && recentLatest.vibration > threshold.vibration);
    const anomalies = Number(temperatureAbnormal) + Number(vibrationAbnormal);
    const overdue = asset.lastMaintenanceDate ? differenceInCalendarDays(referenceDate, parseISO(asset.lastMaintenanceDate)) > settings.maintenanceIntervalDays : null;
    const postMaintenanceReadings = asset.lastMaintenanceDate ? assetReadings.filter((reading) => parseISO(reading.timestamp) >= parseISO(asset.lastMaintenanceDate!) && reading.usageHours !== null) : [];
    const usageValues = postMaintenanceReadings.map((reading) => reading.usageHours as number);
    const hoursSinceMaintenance = usageValues.length >= 2 ? Math.max(...usageValues) - Math.min(...usageValues) : null;
    const breakdown: ScoreBreakdown = {
      repeatFaults: Math.min(repeatOccurrences * 10, 30), downtime: Math.min(downtime * 2.5, 25),
      sensorAnomalies: (temperatureAbnormal ? 10 : 0) + (vibrationAbnormal ? 10 : 0),
      usage: hoursSinceMaintenance === null ? 0 : Math.min((hoursSinceMaintenance / threshold.usageInterval) * 15, 15),
      overdueMaintenance: overdue === true ? 10 : 0,
    };
    const score = Math.min(100, Math.round((Object.values(breakdown).reduce((a, b) => a + b, 0) + Number.EPSILON) * 10) / 10);
    const reasons: string[] = []; const recommendedActions: string[] = []; const warnings: string[] = []; const evidence = new Set<string>();
    recurringGroups.forEach((group) => { reasons.push(`${group.length} repeated ${group[0].faultType.toLowerCase()} incidents in the last 90 days`); group.forEach((ticket) => evidence.add(ticket.id));
      recommendedActions.push(group[0].faultType.toLowerCase().includes('electrical') ? 'Request inspection by a qualified electrical technician.' : `Investigate recurring ${group[0].faultType.toLowerCase()} incidents.`) });
    if (downtime > 0) { reasons.push(`${downtime.toFixed(1)} recorded downtime hours in the last 90 days`); recentTickets.forEach((ticket) => evidence.add(ticket.id)); if (downtime >= 5) recommendedActions.push('Review maintenance history and schedule an inspection.') }
    if (temperatureAbnormal) { reasons.push(`Latest temperature ${recentLatest!.temperature}°C exceeds the ${threshold.temperature}°C demonstration threshold`); evidence.add(recentLatest!.id); recommendedActions.push('Request a qualified thermal inspection.') }
    if (vibrationAbnormal) { reasons.push(`Latest vibration ${recentLatest!.vibration} mm/s exceeds the ${threshold.vibration} mm/s demonstration threshold`); evidence.add(recentLatest!.id); recommendedActions.push('Request a qualified mechanical inspection.') }
    if (hoursSinceMaintenance !== null) reasons.push(`${hoursSinceMaintenance.toFixed(0)} operating hours accumulated since maintenance`); else warnings.push('Insufficient usage history to score utilization; no usage points awarded.');
    if (overdue === true) { reasons.push(`Maintenance is overdue by the ${settings.maintenanceIntervalDays}-day demonstration interval`); recommendedActions.push('Schedule preventive maintenance.') }
    if (overdue === null) warnings.push('Last maintenance date is unknown; overdue status cannot be confirmed.');
    if (!latest) { warnings.push('No sensor readings are available; equipment is not confirmed healthy.'); recommendedActions.push('Verify sensor mapping and data availability.') }
    else if (!recentLatest) { warnings.push('Latest sensor reading is stale (older than seven days); equipment is not confirmed healthy.'); recommendedActions.push('Verify sensor data availability and collect a current reading.') }
    else { if (recentLatest.temperature === null) warnings.push('Latest temperature measurement is unavailable.'); if (recentLatest.vibration === null) warnings.push('Latest vibration measurement is unavailable.') }
    const uniqueActions = [...new Set(recommendedActions)]; if (!uniqueActions.length) uniqueActions.push('Continue routine monitoring and the configured preventive maintenance schedule.');
    return { equipment: asset, score, level: classifyPriority(score), breakdown, repeatFaults, repeatOccurrences, downtime, anomalies, overdue,
      hoursSinceMaintenance, reasons, recommendedActions: uniqueActions, action: uniqueActions[0], evidenceRecordIds: [...evidence], dataQualityWarnings: warnings };
  }).sort((a, b) => b.score - a.score || a.equipment.id.localeCompare(b.equipment.id));
}
