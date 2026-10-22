import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  BaseQueryParams,
  DataElement,
  Dataset,
  DhisFetchStructurePayload,
  DhisLoginPayload,
  DhisLoginResponse,
  DhisSyncNowPayload,
  FileDatasourceUploadPayload,
  OrganisationMapping,
  OrganisationUnitNode,
  PaginatedResponse,
  PeriodType
} from '../../api/models';
import { buildHttpParams } from '../../api/query-params.util';
import { buildJsonFormData } from '../../api/form-data.util';

@Injectable({
  providedIn: 'root'
})
export class DhisApiService {
  private readonly http = inject(HttpClient);

  // ---------------------------------------------------------------------------
  // DHIS2 Operations
  // ---------------------------------------------------------------------------

  /**
   * Tests DHIS2 login and returns accessible org units, datasets, data elements, and indicators.
   * Endpoint: POST /api/v1/dhis (type_of_process: 'login')
   */
  loginDhis(payload: DhisLoginPayload): Observable<DhisLoginResponse> {
    return this.http.post<DhisLoginResponse>('/api/v1/dhis', payload);
  }

  /**
   * Triggers background structure fetching / scheduling job creation for a DHIS2 instance.
   * Endpoint: POST /api/v1/dhis (type_of_process: 'fetch_data_structure')
   */
  fetchDataStructure(payload: DhisFetchStructurePayload): Observable<{ message: string }> {
    return this.http.post<{ message: string }>('/api/v1/dhis', payload);
  }

  /**
   * Schedules immediate sync for an existing DHIS2 connection.
   * Endpoint: POST /api/v1/dhis (type_of_process: 'sync_now')
   */
  syncNow(payload: DhisSyncNowPayload): Observable<{ message: string }> {
    return this.http.post<{ message: string }>('/api/v1/dhis', payload);
  }

  /**
   * Creates a dataset from a DHIS2 sync configuration.
   * Expects multipart/form-data with stringified JSON payload under key 'json'.
   * Endpoint: POST /hub_api/post_dhis
   */
  createDatasetFromDhis(payload: Record<string, unknown>): Observable<Dataset> {
    const formData = buildJsonFormData('json', payload);
    return this.http.post<Dataset>('/hub_api/post_dhis', formData);
  }

  // ---------------------------------------------------------------------------
  // Organisation Mappings & File Datasources
  // ---------------------------------------------------------------------------

  getOrganisationMappings(
    params?: BaseQueryParams
  ): Observable<PaginatedResponse<OrganisationMapping>> {
    return this.http.get<PaginatedResponse<OrganisationMapping>>('/api/v1/organisation-mappings', {
      params: buildHttpParams(params)
    });
  }

  /**
   * Uploads an organisation mapping Excel/CSV file with mapping definitions.
   * Multipart keys: 'file', 'json' (stringified { id?, name }), and optional 'sheet_name'.
   * Endpoint: POST /api/v1/organisation-mappings
   */
  uploadOrganisationMapping(
    name: string,
    file: File,
    sheetName?: string,
    mappingId?: number
  ): Observable<OrganisationMapping> {
    const formData = buildJsonFormData(
      'json',
      { id: mappingId, name },
      file,
      file.name,
      sheetName ? { sheet_name: sheetName } : undefined
    );
    return this.http.post<OrganisationMapping>('/api/v1/organisation-mappings', formData);
  }

  /**
   * Uploads data file and transforms rows using an organisation mapping.
   * Multipart keys: 'file', 'json' (stringified FileDatasourceUploadPayload), and optional 'sheet_name'.
   * Endpoint: POST /api/v1/file-datasource
   */
  uploadFileDatasource(
    payload: FileDatasourceUploadPayload,
    file: File,
    sheetName?: string
  ): Observable<unknown> {
    const formData = buildJsonFormData(
      'json',
      payload,
      file,
      file.name,
      sheetName ? { sheet_name: sheetName } : undefined
    );
    return this.http.post<unknown>('/api/v1/file-datasource', formData);
  }

  // ---------------------------------------------------------------------------
  // Metadata Catalog (Org Units, Data Elements, Period Types)
  // ---------------------------------------------------------------------------

  getOrganisationUnits(
    params?: BaseQueryParams
  ): Observable<PaginatedResponse<OrganisationUnitNode>> {
    return this.http.get<PaginatedResponse<OrganisationUnitNode>>('/api/v1/organisation-units', {
      params: buildHttpParams(params)
    });
  }

  getDataElements(params?: BaseQueryParams): Observable<PaginatedResponse<DataElement>> {
    return this.http.get<PaginatedResponse<DataElement>>('/api/v1/data-elements', {
      params: buildHttpParams(params)
    });
  }

  getPeriodTypes(params?: BaseQueryParams): Observable<PaginatedResponse<PeriodType>> {
    return this.http.get<PaginatedResponse<PeriodType>>('/api/v1/period_types', {
      params: buildHttpParams(params)
    });
  }
}
