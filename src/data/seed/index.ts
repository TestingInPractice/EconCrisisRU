import { getDb } from '../../services/db';
import { SEED_INDICATORS } from './indicators';
import { SEED_CRISES } from './crises';
import { SEED_RECORDS } from './records';
import { dataService } from '../../services/data-service';

const SEED_VERSION = 3;

export async function loadSeedData(): Promise<void> {
  const db = await getDb();
  const storedVersion = await db.get('settings', 'seed_version');

  if (storedVersion?.value === SEED_VERSION) {
    return;
  }

  await db.clear('indicators');
  await db.clear('records');
  await db.clear('crises');
  await db.clear('sources');

  for (const meta of SEED_INDICATORS) {
    await dataService.saveIndicatorMeta(meta);
  }
  await dataService.saveIndicatorRecords(SEED_RECORDS);
  await dataService.saveCrisisEvents(SEED_CRISES);

  await db.put('settings', { key: 'seed_version', value: SEED_VERSION });
}
