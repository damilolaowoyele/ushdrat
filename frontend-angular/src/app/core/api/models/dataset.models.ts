export interface PaginatedResponse<T> {
  total: number;
  page: number;
  items: T[];
}

export interface BaseQueryParams {
  page?: number;
  pagesize?: number;
  paging?: 'true' | 'false';
  filter?: string;
  search?: string;
  sort?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface Category {
  id: number;
  name: string;
}

export interface DataTypeInfo {
  name: string;
  description?: string;
}

export interface DatasetTag {
  id: number;
  name: string;
}

export interface DatasetColumn {
  id?: number;
  name: string;
  data_type: string;
  description?: string;
  dataset_file_id?: number;
  created_at?: string;
  updated_at?: string;
  hidden?: boolean;
  expression?: string | null;
  type?: string;
}

export interface DatasetFileVersion {
  id: number;
  dataset_id?: number;
  file_path?: string;
  version_code: string;
  rows: number;
  created_at: string;
}

export interface Dataset {
  id: number;
  name: string;
  description?: string | null;
  is_public: boolean;
  created_at: string;
  updated_at?: string | null;
  user_id: number;
  category_id: number;
  category?: string;
  source?: string | null;
  slug: string;
  uid: string;
  connection_id?: number | null;
  table_name?: string | null;
  data_source_type_id?: number | null;
  data_source_type?: {
    id: number;
    category: string;
    value: string;
  } | null;
  extras?: Record<string, unknown> | null;
}

export interface DatasetDetailResponse extends Dataset {
  tags: string[];
  preview: Record<string, unknown>[];
  version: string | null;
  version_id: number;
  versions: DatasetFileVersion[];
  columns: DatasetColumn[];
  user: {
    id: number;
    username?: string | null;
    email?: string | null;
    firstName?: string | null;
    lastName?: string | null;
  };
}

export type DatasetFilterOp = '=' | '>' | '<' | '>=' | '<=' | '!=' | 'LIKE' | 'IN';

export interface DatasetFilterCondition {
  field: string;
  op: DatasetFilterOp;
  value: unknown;
}

export interface DatasetDataPageRequest {
  version?: string;
  page_size?: number;
  page?: number;
  shuffle?: boolean | string;
  filters?: DatasetFilterCondition[];
}

export interface DatasetDataPageResponse {
  status?: string;
  data?: Record<string, unknown>[];
  rows?: number;
  total_records?: number;
  total_pages?: number;
  page?: number;
  page_size?: number;
  columns?: string[];
  [key: string]: unknown;
}

export interface FolderCategory {
  id: number;
  name: string;
  folder_type?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
  updated_by?: number | null;
  uid?: string;
}

export interface FolderTreeNode {
  key: string | number;
  title: string;
  level: number;
  item_id?: number;
  children?: FolderTreeNode[];
}

export interface UserShare {
  id: number;
  user_id: number;
  item_id: number;
  item_type: string;
  role: number;
  created_at?: string;
  updated_at?: string;
}

export interface TeamShare {
  id: number;
  team_id: number;
  item_id: number;
  item_type: string;
  role: number;
  created_at?: string;
  updated_at?: string;
}

export interface ShareItem {
  user_id?: number;
  team_id?: number;
  item_id: number;
  item_type: string;
  role: number;
}

export interface ShareRequest {
  shared_with_users: ShareItem[];
  shared_with_teams: ShareItem[];
}

export interface ShareResponse {
  users_share: UserShare[];
  teams_share: TeamShare[];
}

export interface CreateShareResponse {
  share: {
    users: UserShare[];
    teams: TeamShare[];
  };
}
