export interface ForecastModel {
  id: string;
  name: string;
  description: string;
  predictors: string[];
  parameters: Record<string, number>;
}

export interface ForecastResult {
  modelId: string;
  indicatorId: string;
  predictions: Array<{ date: string; value: number; confidenceLow: number; confidenceHigh: number }>;
  probability: number;
  timestamp: string;
}
