export interface IndicatorSignal {
  indicatorId: string;
  name: string;
  value: number;
  displayValue?: number;
  threshold: number;
  direction: 'above' | 'below';
  weight: number;
  score: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

export interface ModelResult {
  modelName: string;
  modelId: string;
  probability: number;
  description: string;
  expectedTimeMonths?: number;
}

export interface GovernmentAction {
  id: string;
  name: string;
  probability: number;
  timeframe: string;
  historicalPrecedent: string;
  category: 'monetary' | 'fiscal' | 'regulatory' | 'capital_controls' | 'social' | 'other';
}

export interface CrisisForecast {
  overallProbability: number;
  confidenceInterval: [number, number];
  models: ModelResult[];
  signals: IndicatorSignal[];
  actions: GovernmentAction[];
  timestamp: string;
  dataFreshness: string;
}
