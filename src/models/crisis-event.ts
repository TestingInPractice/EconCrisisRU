export interface CrisisEvent {
  id: string;
  name: string;
  yearStart: number;
  yearEnd: number;
  type: CrisisType;
  severity: CrisisSeverity;
  description: string;
  causes: string[];
  consequences: string[];
  indicators: string[];
}

export type CrisisType =
  | 'default'
  | 'hyperinflation'
  | 'recession'
  | 'currency'
  | 'structural'
  | 'agricultural';

export type CrisisSeverity = 'critical' | 'high' | 'medium' | 'low';
