export interface IndicatorMeta {
  id: string;
  name: string;
  nameEn: string;
  unit: string;
  category: IndicatorCategory;
  source: string;
  frequency: 'year' | 'quarter' | 'month' | 'day';
  description: string;
  minYear: number;
  maxYear: number;
}

export type IndicatorCategory =
  | 'inflation'
  | 'gdp'
  | 'employment'
  | 'exchange_rate'
  | 'debt'
  | 'budget'
  | 'monetary'
  | 'external'
  | 'commodity'
  | 'production';

export interface IndicatorRecord {
  indicatorId: string;
  date: string;
  value: number;
  source: string;
}

export type TimeSeries = IndicatorRecord[];
