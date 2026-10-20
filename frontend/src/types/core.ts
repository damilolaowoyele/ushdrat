export interface User{
    id: number;
    username: string;
    email: string;
    firstName?: string;
    lastName?: string;
}

export interface UserToken {
    id: number;
    user_id: number;
    token: string;
    created_at: string;
    updated_at: string;
    expires_at: string;
    name: string;
}

export interface Team {
    id?: number;
    name: string;
    members?: User[];
    active?: boolean;
    created_at?: string;
    updated_at?: string;
    created_by?: User;
    updated_by?: User;
    slug?: string;
}

export interface CustomRole {
    id?: number;
    name: string;
    active?: boolean;
}

export interface TeamUser {
    id?: number;
    team_id: number;
    user_id: number;
    user_role: number;
    created_at?: string;
    updated_at?: string;
    created_by?: User;
    updated_by?: User;
    user?: User;
    role?: CustomRole;
}

export interface TeamUser {
    id?: number;
    team_id: number;
    user_id: number;
    user_role: number;
    created_at?: string;
    updated_at?: string;
    created_by?: User;
    updated_by?: User;
    user?: User;
    role?: CustomRole;
}

export interface TeamUserInvite {
    id?: number;
    team_id: number;
    email: string;
    user_role: number;
    created_at?: string;
    updated_at?: string;
    created_by?: User;
    updated_by?: User;
}

export interface FolderCategory {
    id?: number;
    name: string;
    folder_type: 'dataset' | 'chart' | 'dashboard';
    created_at?: string;
    updated_at?: string;
    created_by?: User;
    updated_by?: User;
    uid?: string;
}

export interface UserShare{
    id?: number;
    role: number;
    item_id: number;
    item_type: 'dataset' | 'chart' | 'dashboard';
    user_id: number;
    user?: User;
}

export interface TeamShare{
    id?: number;
    team_id: number;
    role: number;
    item_id: number;
    item_type: 'dataset' | 'chart' | 'dashboard';
}

export interface AppLookup {
    id: number;
    key: string;
    value: string;
    active: boolean;
}