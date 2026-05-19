export interface DataSource {
  id: string;
  name: string;
  url: string;
  description: string;
  lastUpdated: string;
}

export interface ImportResult {
  success: boolean;
  imported: number;
  skipped: number;
  errors: string[];
}

export type ExportFormat = 'csv' | 'json';
