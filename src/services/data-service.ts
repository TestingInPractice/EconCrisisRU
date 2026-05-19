import type { IndicatorMeta, IndicatorRecord, TimeSeries } from '../models/indicator';
import type { CrisisEvent } from '../models/crisis-event';
import type { ImportResult, ExportFormat } from '../models/data-source';
import { getDb } from './db';

export class DataService {
  async getIndicator(id: string, fromDate?: string, toDate?: string): Promise<TimeSeries> {
    const db = await getDb();
    const tx = db.transaction('records', 'readonly');
    const store = tx.objectStore('records');
    const index = store.index('indicatorId');
    let range = IDBKeyRange.only(id);

    let results = await index.getAll(range);

    results = results.filter(r => r.indicatorId === id);

    if (fromDate) {
      results = results.filter(r => r.date >= fromDate);
    }
    if (toDate) {
      results = results.filter(r => r.date <= toDate);
    }

    results.sort((a, b) => a.date.localeCompare(b.date));
    return results;
  }

  async getAllIndicators(): Promise<IndicatorMeta[]> {
    const db = await getDb();
    return db.getAll('indicators');
  }

  async getIndicatorMeta(id: string): Promise<IndicatorMeta | undefined> {
    const db = await getDb();
    return db.get('indicators', id);
  }

  async getCrisisEvents(fromDate?: number, toDate?: number): Promise<CrisisEvent[]> {
    const db = await getDb();
    const all = await db.getAll('crises');
    return all.filter(e => {
      if (fromDate && e.yearEnd < fromDate) return false;
      if (toDate && e.yearStart > toDate) return false;
      return true;
    }).sort((a, b) => a.yearStart - b.yearStart);
  }

  async saveIndicatorMeta(meta: IndicatorMeta): Promise<void> {
    const db = await getDb();
    await db.put('indicators', meta);
  }

  async saveIndicatorRecords(records: IndicatorRecord[]): Promise<void> {
    const db = await getDb();
    const tx = db.transaction('records', 'readwrite');
    const store = tx.objectStore('records');
    for (const record of records) {
      await store.put(record);
    }
    await tx.done;
  }

  async saveCrisisEvents(events: CrisisEvent[]): Promise<void> {
    const db = await getDb();
    const tx = db.transaction('crises', 'readwrite');
    const store = tx.objectStore('crises');
    for (const event of events) {
      await store.put(event);
    }
    await tx.done;
  }

  async importData(file: File): Promise<ImportResult> {
    const text = await file.text();
    const result: ImportResult = { success: true, imported: 0, skipped: 0, errors: [] };

    try {
      if (file.name.endsWith('.json')) {
        const parsed = JSON.parse(text);
        const records: IndicatorRecord[] = parsed.data || parsed;
        await this.saveIndicatorRecords(records);
        result.imported = records.length;
      } else if (file.name.endsWith('.csv')) {
        const lines = text.split('\n').filter(l => l.trim());
        if (lines.length < 2) {
          result.errors.push('CSV must have header + data rows');
          result.success = false;
          return result;
        }
        const records: IndicatorRecord[] = [];
        for (let i = 1; i < lines.length; i++) {
          const vals = lines[i].split(';').map(v => v.trim());
          if (vals.length < 3) {
            result.skipped++;
            continue;
          }
          records.push({
            indicatorId: vals[0],
            date: vals[1],
            value: parseFloat(vals[2].replace(',', '.')),
            source: vals[3] || '',
          });
        }
        await this.saveIndicatorRecords(records);
        result.imported = records.length;
      } else {
        result.errors.push('Unsupported format. Use .csv or .json');
        result.success = false;
      }
    } catch (err) {
      result.success = false;
      result.errors.push(err instanceof Error ? err.message : 'Unknown error');
    }
    return result;
  }

  async exportData(
    ids: string[],
    format: ExportFormat,
    fromDate?: string,
    toDate?: string
  ): Promise<Blob> {
    let allRecords: IndicatorRecord[] = [];
    for (const id of ids) {
      const records = await this.getIndicator(id, fromDate, toDate);
      allRecords = allRecords.concat(records);
    }

    let content: string;
    if (format === 'json') {
      content = JSON.stringify({ data: allRecords, exportedAt: new Date().toISOString() }, null, 2);
    } else {
      const rows = allRecords.map(r => `${r.indicatorId};${r.date};${r.value};${r.source}`);
      rows.unshift('indicator_id;date;value;source');
      content = rows.join('\n');
    }

    const mime = format === 'json' ? 'application/json' : 'text/csv;charset=utf-8;';
    return new Blob([content], { type: mime });
  }
}

export const dataService = new DataService();
