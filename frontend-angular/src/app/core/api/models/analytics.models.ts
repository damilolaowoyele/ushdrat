export interface ChartMetric {
  column: string;
  value?: string;
  name?: string;
  aggregation?: string;
  chart_type: string;
  color?: string;
  label?: string;
}

export interface ChartDataRequestMetric extends ChartMetric {
  value: string;
  name: string;
  aggregation: string;
}

export interface FilterOption {
  column: string;
  operator: string;
  value: unknown;
}

export interface ChartDataRequest {
  dataset_id: number;
  columns: string[];
  metrics: ChartDataRequestMetric[];
  filters?: FilterOption[];
  version?: string;
  data?: Record<string, unknown>[];
}

export interface ChartDataColumn {
  column_name: string;
  values: unknown[];
  type?: string;
  [key: string]: unknown;
}

export interface ChartDataResponse {
  labels: {
    column_name: string;
    values: unknown[];
  }[];
  data: ChartDataColumn[];
}

export interface UniqueValuesResponse {
  unique_values: unknown[];
}

export interface SavedChart {
  id?: number;
  name: string;
  dataset_id: number;
  dimensions?: string[];
  metrics?: ChartMetric[];
  filters?: FilterOption[];
  options?: Record<string, unknown>;
  chart_type?: string;
  uid?: string;
  is_public?: boolean;
  data?: Record<string, unknown>[];
  file_path?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
  updated_by?: number;
}

export interface Dashboard {
  id?: number;
  title: string;
  charts?: unknown[];
  uid?: string;
  extra?: Record<string, unknown>;
  filter?: FilterOption[] | Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
  updated_by?: number;
}

export type IndicatorBlockType = 'element' | 'operator' | 'number' | 'constant';

export interface IndicatorBlock {
  type: IndicatorBlockType;
  value: string | number;
  label: string;
}

export interface Indicator {
  id?: number;
  name: string;
  code?: string;
  description?: string;
  type?: string;
  factor?: number;
  numerator?: IndicatorBlock[] | Record<string, unknown> | string;
  denominator?: IndicatorBlock[] | Record<string, unknown> | string;
  thresholds?: Record<string, unknown>;
  status?: string | number;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
  updated_by?: number;
}

export interface DataElement {
  id: number;
  name: string;
  code?: string;
  description?: string;
  period_type_id?: number;
  value_type?: string;
  aggregation_type?: string;
  created_at?: string;
  updated_at?: string;
}

export interface OrganisationUnitNode {
  id: number;
  name: string;
  code?: string;
  level?: number;
  parent_id?: number | null;
  children?: OrganisationUnitNode[];
}

export interface PeriodType {
  id: number;
  name: string;
  description?: string;
}

export interface FacilityMartResponse {
  data: Record<string, unknown>[];
  total: number;
}
