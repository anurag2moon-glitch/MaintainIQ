import type { MaintenIQDatabase } from './db';
import { defaultSettings } from './constants';
import { processDatasets } from './importer';

export async function loadDemoData(database: MaintenIQDatabase, force = false) {
  if (!force && await database.settings.get('initialized')) return;
  const [equipment, maintenance, sensors] = await Promise.all(['/data/equipment.csv', '/data/maintenance.csv', '/data/sensors.csv'].map((url) => fetch(url).then((response) => { if (!response.ok) throw new Error(`Could not load ${url}`); return response.text() })));
  const result = processDatasets({ equipment, maintenance, sensors }); const now = new Date().toISOString(); const importId = `DEMO-${Date.now()}`;
  await database.transaction('rw', database.tables, async () => {
    if (force) await Promise.all(database.tables.map((table) => table.clear()));
    await database.equipment.bulkPut(result.equipment); await database.tickets.bulkPut(result.tickets); await database.readings.bulkPut(result.readings);
    await database.qualityIssues.bulkPut(result.issues.map((item) => ({ ...item, importId })));
    await database.importLogs.put({ id: importId, fileName: 'Bundled synthetic datasets', importDate: now, ...result.stats });
    await database.settings.bulkPut([{ key: 'initialized', value: true }, { key: 'appSettings', value: defaultSettings }]);
  });
  return result;
}
export const seed = loadDemoData;
