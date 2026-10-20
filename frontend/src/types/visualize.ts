import { EChartData } from "../chart/chartOptionsFactory";
import { User } from "./core";
import { Dataset } from "./dataset";

export interface ChartQueryData {
  dataset_id?: number;
  columns: string[];
  data: any;
  labels: any;
  metrics: ChartMetric[];
  filters?: FilterOption[];
}

export interface DimOption{
    data_type?: string;
    label: string;
    value: string;
    optional?: any;
}

export interface ChartMetric{
    data_type?: string;
    label: string;
    value: string;
    aggregation?: any;
    name?: string;
    chart_type?: string;
}

export interface ChartType {
  value: string;
  title: string;
}

export interface DatasetMetadata {
  id: number;
  unique_values?: { [key: string]: any[] };
}

export interface FilterOption {
  column: string;
  operator: string;
  value: string | number | boolean | string[] | number[] | boolean[] | { from: string; to: string };
  optional?: any;
}

export interface Chart{ 
  id?: number;
  name: string;
  dataset_id: number;
  dataset?: Dataset;
  data: EChartData;
  dimensions?: DimOption[];
  metrics?: ChartMetric[];
  filters?: FilterOption[];
  options?: any; // Additional options for the chart
  uid?: string;
  created_at?: string;
  updated_at?: string;
  chart_type: string[];
  is_public?: boolean;
  created_by?: string;
  updated_by?: string;
  created_by_user?: User;
  updated_by_user?: User;
}


export interface DashboardChart{
  id: string;
  chart_id: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DashboardExtra{
  title?: string;
  title_settings?: any;
}

export interface Dashboard{
  id?: number;
  charts: DashboardChart[];
  title: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
  updated_by?: string;
  uid?: string;
  extra?: DashboardExtra;
}

