import { User } from "./core";

export interface PeriodType {
    id?: number;
    name: string;
    description: string;
    created_at?: string;
    updated_at?: string;
    active?: boolean;
}

export interface DataElement {
    id?: number;
    name: string;
    description: string;
    period_type_id: number;
    created_at?: string;
    updated_at?: string;
    is_active?: boolean;
    last_synced_at?: string;

    period_type?: PeriodType;
}


export interface OrganisationUnit {
    id?: number;
    name: string;
    description: string;
    created_at?: string;
    updated_at?: string;
    is_active?: boolean;
    organisation_unit_code?: string;
    children?: OrganisationUnit[];
    props?: OrganisationUnitProperty[];
    level?: OrganisationUnitLevel;
}


export interface OrganisationUnitProperty {
    id?: number;
    organisation_unit_id: number;
    attribute_id: number;
    value?: string;
    attribute?: OrganisationUnitAttribute;
}

export interface OrganisationUnitAttribute {
    id?: number;
    name: string;
}

export interface OrganisationUnitLevel {
    id?: number;
    name: string;
}


export interface MappingColumn {
  name: string;
  data_type: string;
}


export interface OrgMapping {
    id?: number;
    name: string;
    created_at?: string;
    updated_at?: string;
    created_by?: number;
    updated_by?: number;
    file_name?: string;
    created_user?: User;
    updated_user?: User;
    column_definitions?: MappingColumn[];
    master_facility_columns?: string;

}
export type ExpressionBlockType = 'element' | 'operator' | 'constant';
export interface ExpressionBlock { id: string; type: ExpressionBlockType; value: string; label: string; }

export interface Indicator {
    id?: number | string;
    name: string;
    code: string;
    description: string;
    factor: number;
    created_at?: string;
    updated_at?: string;
    created_by?: number;
    updated_by?: number;
    created_user?: User;
    updated_user?: User;
    numerator: ExpressionBlock[];
    denominator: ExpressionBlock[];
    status?: 'Active' | 'Inactive';
    type: 'Percentage' | 'Ratio' | 'Rate per 1,000' | 'Rate per 100,000' | 'Count';
}


export interface DataElementMapping {
    source_column_name: string;
    data_element?: string;
    source_column_label?: string;
}