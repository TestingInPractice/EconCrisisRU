export interface UserSettings {
  theme: 'light' | 'dark';
  language: 'ru';
  chartColors: string[];
  defaultPeriod: [number, number];
  dataVersion: number;
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  language: 'ru',
  chartColors: ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6'],
  defaultPeriod: [1992, 2026],
  dataVersion: 2
};
