import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ApiConnection,
  BaseQueryParams,
  ConnectionLog,
  CreateDbDatasetPayload,
  DatabaseConnection,
  Dataset,
  PaginatedResponse,
  TableColumnsResponse,
  TablesResponse,
  TestConnectionPayload,
  TestConnectionResponse
} from '../../api/models';
import { buildHttpParams } from '../../api/query-params.util';
import { buildJsonFormData } from '../../api/form-data.util';

@Injectable({
  providedIn: 'root'
})
export class ConnectionApiService {
  private readonly http = inject(HttpClient);

  // ---------------------------------------------------------------------------
  // Database Connections (Catalog)
  // ---------------------------------------------------------------------------

  getDatabaseConnections(
    params?: BaseQueryParams
  ): Observable<PaginatedResponse<DatabaseConnection>> {
    return this.http.get<PaginatedResponse<DatabaseConnection>>('/api/v1/database_connections', {
      params: buildHttpParams(params)
    });
  }

  getDatabaseConnection(id: number): Observable<DatabaseConnection> {
    return this.http.get<DatabaseConnection>(`/api/v1/database_connections/${id}`);
  }

  createDatabaseConnection(
    payload: Partial<DatabaseConnection>
  ): Observable<DatabaseConnection> {
    return this.http.post<DatabaseConnection>('/api/v1/database_connections', payload);
  }

  updateDatabaseConnection(
    id: number,
    payload: Partial<DatabaseConnection>
  ): Observable<DatabaseConnection> {
    return this.http.put<DatabaseConnection>(`/api/v1/database_connections/${id}`, payload);
  }

  deleteDatabaseConnection(id: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/database_connections/${id}`);
  }

  // ---------------------------------------------------------------------------
  // Live Connection Testing & Table Introspection
  // ---------------------------------------------------------------------------

  /**
   * Tests database credentials connectivity.
   * Endpoint: POST /api/v1/connections
   */
  testConnection(payload: TestConnectionPayload): Observable<TestConnectionResponse> {
    return this.http.post<TestConnectionResponse>('/api/v1/connections', payload);
  }

  /**
   * Introspects list of tables for a configured database connection.
   * Endpoint: GET /api/v1/connections/<id>
   */
  getConnectionTables(id: number): Observable<TablesResponse> {
    return this.http.get<TablesResponse>(`/api/v1/connections/${id}`);
  }

  /**
   * Introspects schema columns of a specific table in a database connection.
   * Endpoint: GET /api/v1/connections/<id>?table_name=<table_name>
   */
  getTableColumns(id: number, tableName: string): Observable<TableColumnsResponse> {
    return this.http.get<TableColumnsResponse>(`/api/v1/connections/${id}`, {
      params: buildHttpParams({ table_name: tableName })
    });
  }

  // ---------------------------------------------------------------------------
  // Dataset Creation via Database Source
  // ---------------------------------------------------------------------------

  /**
   * Converts a remote SQL table into a parquet dataset.
   * Expects multipart/form-data with stringified JSON payload under key 'json'.
   * Endpoint: POST /hub_api/post_db
   */
  createDatasetFromDb(payload: CreateDbDatasetPayload): Observable<Dataset> {
    const formData = buildJsonFormData('json', payload);
    return this.http.post<Dataset>('/hub_api/post_db', formData);
  }

  // ---------------------------------------------------------------------------
  // API Connections & Integration Logs
  // ---------------------------------------------------------------------------

  getApiConnections(params?: BaseQueryParams): Observable<PaginatedResponse<ApiConnection>> {
    return this.http.get<PaginatedResponse<ApiConnection>>('/api/v1/api_connections', {
      params: buildHttpParams(params)
    });
  }

  createApiConnection(payload: Partial<ApiConnection>): Observable<ApiConnection> {
    return this.http.post<ApiConnection>('/api/v1/api_connections', payload);
  }

  deleteApiConnection(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`/api/v1/api_connections/${id}`);
  }

  getConnectionLogs(params?: BaseQueryParams): Observable<PaginatedResponse<ConnectionLog>> {
    return this.http.get<PaginatedResponse<ConnectionLog>>('/api/v1/connection_logs', {
      params: buildHttpParams(params)
    });
  }
}
