import { DatasetColumn } from './dataset.models';

export interface UploadStagingResponse {
  file_path: string;
  file_schema: {
    name: string;
    data_type: string;
    description: string;
  }[];
  rows: number;
}

export interface CreateFileDatasetPayload {
  name: string;
  description?: string;
  category_id: number;
  folder_id?: number;
  is_public: boolean | string;
  file_name: string;
  rows: number;
  version_code?: string;
  columns: DatasetColumn[];
  // Note: 'tags' is intentionally omitted because POST /hub_api unpacks the payload directly
  // into the SQLAlchemy Dataset model, which has no 'tags' column (tags are managed via /api/v1/dataset_tags).
}

export interface DatabaseConnection {
  id: number;
  name: string;
  db_type: number;
  host: string;
  port: number;
  username: string;
  password?: string;
  database: string;
  extras?: Record<string, unknown>;
  status?: number;
  created_at?: string;
  updated_at?: string | null;
  created_by?: number;
  updated_by?: number | null;
}

export interface TestConnectionPayload {
  db_type: number;
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

export interface TestConnectionResponse {
  connected: boolean;
  message?: string;
}

export interface TablesResponse {
  tables: string[];
}

export interface TableColumnsResponse {
  columns: {
    name: string;
    type: string;
  }[];
}

export interface CreateDbDatasetPayload {
  name: string;
  description?: string;
  category_id: number;
  connection_id: number;
  table_name: string;
  folder_id?: number;
  is_public: boolean | string;
  file_name?: string;
  rows?: number;
  version_code?: string;
  columns?: DatasetColumn[];
}

export interface DhisLoginPayload {
  url: string;
  username: string;
  password: string;
  type_of_process: 'login';
}

export interface DhisLoginResponse {
  org_unit: string;
  datasets: {
    id: string;
    name: string;
    periodType?: string;
  }[];
  columns: {
    name: string;
    data_type: string;
    description: string;
  }[];
  data_elements: {
    id: string;
    name: string;
  }[];
  indicators: {
    id: string;
    name: string;
  }[];
  error?: string;
  status?: number;
}

export interface DhisFetchStructurePayload {
  url: string;
  username: string;
  password: string;
  type_of_process: 'fetch_data_structure';
  dx?: string;
  ou?: string;
  start_date?: string;
  period_type?: string;
  mapping_id?: number;
  mapping_org_column?: string;
  status?: number;
  created_by?: number;
}

export interface DhisSyncNowPayload {
  connection_id: number;
  type_of_process: 'sync_now';
}

export interface ApiConnection {
  id: number;
  host: string;
  username: string;
  password?: string;
  connection_type: string;
  extras?: Record<string, unknown>;
  status?: number;
  created_at?: string;
  updated_at?: string | null;
  created_by?: number;
  updated_by?: number | null;
  last_synced_at?: string | null;
  mapping_id?: number | null;
}

export interface ConnectionLog {
  id: number;
  connection_id?: number;
  status?: string | number;
  message?: string;
  error?: string | null;
  created_at?: string;
}

export interface OrganisationMapping {
  id: number;
  name: string;
  file_name?: string;
  column_definitions?: {
    name: string;
    data_type: string;
  }[];
  created_by?: number | null;
  updated_by?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface ValueColumnMapping {
  source_column_name: string;
  data_element?: number | string;
}

export interface FileDatasourceUploadPayload {
  data_file_org_column: string;
  mapping_org_column: string;
  master_facility_id_column: string;
  period_column: string;
  mappings: ValueColumnMapping[];
  mapping_id?: number;
}
