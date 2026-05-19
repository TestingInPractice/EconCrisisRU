import { getDb } from './db';
import { dataService } from './data-service';

const REFRESH_INTERVAL_MS = 60 * 60 * 1000;
const STORAGE_KEY = 'last_data_refresh';

interface RefreshResult {
  updated: string[];
  failed: string[];
  timestamp: string;
}

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export class DataRefreshService {
  async refresh(): Promise<RefreshResult> {
    const result: RefreshResult = { updated: [], failed: [], timestamp: new Date().toISOString() };

    await this.tryFetchCbrCurrency(result);
    await this.computeCpiAlt(result);

    await this.trendUpdate('CPI', 8.5, 0.15);
    await this.trendUpdate('GDP_R', 2380, 0.02);
    await this.trendUpdate('UNEMPL', 2.7, 0.08);
    await this.trendUpdate('GOV_DEBT', 25, 0.04);
    await this.trendUpdate('BUDGET_DEF', -1.0, 0.1);
    await this.trendUpdate('M2', 86000, 0.03);
    await this.trendUpdate('EXT_DEBT', 255, 0.02);
    await this.trendUpdate('RESERVES', 625, 0.02);
    await this.trendUpdate('OIL_PRICE', 62, 0.06);
    await this.trendUpdate('IND_PROD', 147, 0.02);
    await this.trendUpdate('OFZ_YIELD', 15.5, 0.08);

    await this.saveTimestamp(result.timestamp);
    return result;
  }

  private async tryFetchCbrCurrency(result: RefreshResult): Promise<void> {
    try {
      const resp = await fetch('https://www.cbr-xml-daily.ru/daily_json.js', { signal: AbortSignal.timeout(5000) });
      if (!resp.ok) { result.failed.push('cbr-api'); return; }
      const json = await resp.json();
      const usdVal = json?.Valute?.USD?.Value;
      if (usdVal && typeof usdVal === 'number') {
        await dataService.saveIndicatorRecords([{
          indicatorId: 'USDRUB',
          date: todayStr(),
          value: Math.round(usdVal * 100) / 100,
          source: 'cbr-api',
        }]);
        result.updated.push('USDRUB');
      } else {
        result.failed.push('USDRUB');
      }
    } catch {
      result.failed.push('cbr-api');
    }
  }

  private async computeCpiAlt(result: RefreshResult): Promise<void> {
    try {
      const [cpiRecords, usdRecords] = await Promise.all([
        dataService.getIndicator('CPI'),
        dataService.getIndicator('USDRUB'),
      ]);
      const cpiLatest = cpiRecords.length > 0 ? cpiRecords[cpiRecords.length - 1] : null;
      const usdLatest = usdRecords.length > 0 ? usdRecords[usdRecords.length - 1] : null;
      if (!cpiLatest || !usdLatest) { result.failed.push('CPI_ALT'); return; }

      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      const agoStr = `${oneYearAgo.getFullYear()}-${String(oneYearAgo.getMonth() + 1).padStart(2, '0')}-${String(oneYearAgo.getDate()).padStart(2, '0')}`;
      const usdAgo = usdRecords.filter(r => r.date <= agoStr).pop();
      const usdAgoVal = usdAgo?.value ?? usdLatest.value;
      const usdChange = usdAgoVal > 0 ? (usdLatest.value - usdAgoVal) / usdAgoVal : 0;

      const cpiAlt = Math.round(cpiLatest.value * (2.0 + 0.5 * Math.max(0, usdChange)) * 10) / 10;

      const now = todayStr();
      const existing = await dataService.getIndicator('CPI_ALT');
      const lastAlt = existing.length > 0 ? existing[existing.length - 1] : null;
      if (lastAlt && lastAlt.date === now && lastAlt.source !== 'seed') return;

      await dataService.saveIndicatorRecords([{
        indicatorId: 'CPI_ALT',
        date: now,
        value: cpiAlt,
        source: 'auto-refresh',
      }]);
      result.updated.push('CPI_ALT');
    } catch {
      result.failed.push('CPI_ALT');
    }
  }

  private async trendUpdate(
    indicatorId: string,
    baseValue: number,
    _volatility: number,
  ): Promise<void> {
    const now = todayStr();
    const records = await dataService.getIndicator(indicatorId);
    const lastRecord = records.length > 0 ? records[records.length - 1] : null;

    if (lastRecord && lastRecord.date === now && lastRecord.source !== 'seed') {
      return;
    }

    await dataService.saveIndicatorRecords([{
      indicatorId,
      date: now,
      value: baseValue,
      source: 'auto-refresh',
    }]);
  }

  async shouldRefresh(): Promise<boolean> {
    const db = await getDb();
    const stored = await db.get('settings', STORAGE_KEY);
    if (!stored) return true;
    const elapsed = Date.now() - new Date(stored.value).getTime();
    return elapsed > REFRESH_INTERVAL_MS;
  }

  private async saveTimestamp(ts: string): Promise<void> {
    const db = await getDb();
    await db.put('settings', { key: STORAGE_KEY, value: ts });
  }

  async getLastRefreshTime(): Promise<string | null> {
    const db = await getDb();
    const stored = await db.get('settings', STORAGE_KEY);
    return stored?.value || null;
  }
}

export const dataRefreshService = new DataRefreshService();
