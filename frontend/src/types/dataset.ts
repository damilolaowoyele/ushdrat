
export interface Dataset {
    id: number;
    name: string;
    description: string;
    imageUrl?: string;
    created_at?: string;
    updated_at?: string;
    tags?: string[];
    owner?: string;
    link?: string;
    uid: string;
    category: string;
    slug: string;
    is_public: boolean;
}



export interface Column {
    id: number;
    name: string;
    data_type: string;
    description?: string;
    created_at?: string;
    updated_at?: string;
    dataset_file_id?: number;
    hidden?: boolean;
}

export interface Versions {
    version_code: string;
    created_at: string;
    rows: number;
    id: number;
}

export interface DatasetDetails {
    id: number;
    name: string;
    description: string;
    imageUrl?: string;
    created_at?: string;
    updated_at?: string;
    tags?: string[];
    owner?: string;
    link?: string;
    uid: string;
    columns: Column[];
    preview: object[]; // Assuming preview is an array of any type
    version: string;
    version_id: number;
    category: string;
    versions: Versions[];
    //category_id: number;
    // license: string;
    slug: string;
    source?: string;
    user_id: number;
    is_public: boolean;
    deleted: boolean;

}

export interface DatasetEdit {
    id: number;
    name: string;
    description: string;
    is_public: boolean;
    created_at: string;
    updated_at?: string;
    user_id: number;
    source?: string;
    uid: string;
    category_id: number;
    // license: string;
    slug: string;
    deleted: boolean
}

export interface Connection {
    id: number;
    connection_type: string;
    host: string;
    port: string;
    username: string;
    password?: string;
    status: number;
    created_at: string;
    updated_at: string;
    extras?: Record<string, any>;
    created_by?: string;
    updated_by?: string;
};


export interface ConnectionLog {
  id: number;
  message: string | null;
  message_type: string | null;
  created_at: string;
  failed_reason?: string | null;
}

export interface DataTypeDefinition {
    name: string;
    data_type: string;
    description: string;
}