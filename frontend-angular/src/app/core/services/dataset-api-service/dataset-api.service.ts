import { inject, Injectable, Injector, Signal } from '@angular/core';
import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  BaseQueryParams,
  Category,
  CreateFileDatasetPayload,
  CreateShareResponse,
  Dataset,
  DatasetColumn,
  DatasetDataPageRequest,
  DatasetDataPageResponse,
  DatasetDetailResponse,
  DatasetFileVersion,
  FolderCategory,
  FolderTreeNode,
  PaginatedResponse,
  ShareRequest,
  ShareResponse,
  UploadStagingResponse
} from '../../api/models';
import { buildHttpParams } from '../../api/query-params.util';
import { buildJsonFormData } from '../../api/form-data.util';

export interface CreateDatasetFileVersionPayload {
  filename: string;
  dataset_id: number;
  version_code?: string;
  rows: number;
  columns: DatasetColumn[];
}

export interface CreateDatasetFileVersionResponse {
  message: string;
  file_path: string;
  version_code: string;
  rows: number;
  columns: DatasetColumn[];
}

@Injectable({
  providedIn: 'root'
})
export class DatasetApiService {
  private readonly http = inject(HttpClient);
  private readonly injector = inject(Injector);

  // ---------------------------------------------------------------------------
  // Catalog & Metadata
  // ---------------------------------------------------------------------------

  getDatasets(params?: BaseQueryParams): Observable<PaginatedResponse<Dataset>> {
    return this.http.get<PaginatedResponse<Dataset>>('/api/v1/datasets', {
      params: buildHttpParams(params)
    });
  }

  getDatasetById(id: number): Observable<Dataset> {
    return this.http.get<Dataset>(`/api/v1/datasets/${id}`);
  }

  updateDataset(id: number, payload: Partial<Dataset>): Observable<Dataset> {
    return this.http.put<Dataset>(`/api/v1/datasets/${id}`, payload);
  }

  deleteDataset(id: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/datasets/${id}`);
  }

  getCategories(params?: BaseQueryParams): Observable<PaginatedResponse<Category> | Category[]> {
    return this.http.get<PaginatedResponse<Category> | Category[]>('/api/v1/categories', {
      params: buildHttpParams(params)
    });
  }

  getFolderCategories(params?: BaseQueryParams): Observable<PaginatedResponse<FolderCategory>> {
    return this.http.get<PaginatedResponse<FolderCategory>>('/api/v1/folder_categories', {
      params: buildHttpParams(params)
    });
  }

  createFolderCategory(name: string): Observable<FolderCategory> {
    return this.http.post<FolderCategory>('/api/v1/folder_categories', { name });
  }

  updateFolderCategory(id: number, name: string): Observable<FolderCategory> {
    return this.http.put<FolderCategory>(`/api/v1/folder_categories/${id}`, { name });
  }

  getFolderTree(): Observable<{ items: FolderTreeNode[] }> {
    return this.http.get<{ items: FolderTreeNode[] }>('/api/v1/folder_items');
  }

  getShares(itemId: number, itemType: string): Observable<ShareResponse> {
    return this.http.get<ShareResponse>('/api/v1/shares', {
      params: buildHttpParams({ item_id: itemId, item_type: itemType })
    });
  }

  saveShares(payload: ShareRequest): Observable<CreateShareResponse> {
    return this.http.post<CreateShareResponse>('/api/v1/shares', payload);
  }

  deleteShare(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>('/api/v1/shares', {
      params: buildHttpParams({ id })
    });
  }

  // ---------------------------------------------------------------------------
  // Hub Operations
  // ---------------------------------------------------------------------------

  /**
   * Retrieves dataset detail including columns, preview, version history, tags, and user.
   * Note: Schema and preview are exposed through this endpoint. Do NOT call /schema or /summary.
   */
  getDatasetDetail(slug: string | number, version?: string): Observable<DatasetDetailResponse> {
    const params = version ? buildHttpParams({ version }) : undefined;
    return this.http.get<DatasetDetailResponse>(`/hub_api/${slug}`, { params });
  }

  /**
   * Paginates, filters, and slices tabular parquet data via POST /hub_api/<slug>/data
   */
  getDataPage(slug: string, req?: DatasetDataPageRequest): Observable<DatasetDataPageResponse> {
    const payload = req
      ? {
          ...req,
          ...(req.shuffle !== undefined
            ? { shuffle: typeof req.shuffle === 'boolean' ? (req.shuffle ? 'true' : 'false') : String(req.shuffle) }
            : {})
        }
      : {};
    return this.http.post<DatasetDataPageResponse>(`/hub_api/${slug}/data`, payload);
  }

  /**
   * Paginates tabular data via GET /hub_api/<slug>/data
   */
  getDataPageGet(
    slug: string,
    version?: string,
    pageSize = 20,
    page = 1,
    shuffle = false
  ): Observable<DatasetDataPageResponse> {
    const params = buildHttpParams({
      version,
      page_size: pageSize,
      page,
      shuffle: String(shuffle)
    });
    return this.http.get<DatasetDataPageResponse>(`/hub_api/${slug}/data`, { params });
  }

  /**
   * Fetches all registered versions of a dataset.
   */
  getVersions(slug: string): Observable<DatasetFileVersion[]> {
    return this.http.get<DatasetFileVersion[]>(`/hub_api/${slug}/versions`);
  }

  /**
   * Uploads raw dataset file for staging and schema extraction.
   * Multipart key: 'file'
   */
  uploadStagingFile(file: File): Observable<UploadStagingResponse> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<UploadStagingResponse>('/hub_api/upload', formData);
  }

  /**
   * Finalizes dataset creation with metadata and converted parquet file.
   * Multipart key: 'json' (stringified JSON) and optional 'file'.
   */
  createDataset(payload: CreateFileDatasetPayload, file?: File | Blob): Observable<Dataset> {
    const formData = buildJsonFormData('json', payload, file);
    return this.http.post<Dataset>('/hub_api', formData);
  }

  /**
   * Appends a new file version and schema to an existing dataset.
   */
  createDatasetVersion(
    payload: CreateDatasetFileVersionPayload
  ): Observable<CreateDatasetFileVersionResponse> {
    return this.http.post<CreateDatasetFileVersionResponse>('/api/v1/dataset_files', payload);
  }

  // ---------------------------------------------------------------------------
  // Reactive Signal Resources
  // ---------------------------------------------------------------------------

  /**
   * Creates an httpResource tracking a slug and optional version signal.
   */
  datasetDetailResource(
    slugSignal: Signal<string | undefined>,
    versionSignal?: Signal<string | undefined>
  ): HttpResourceRef<DatasetDetailResponse | undefined> {
    return httpResource<DatasetDetailResponse>(
      () => {
        const slug = slugSignal();
        if (!slug) {
          return undefined;
        }
        const version = versionSignal ? versionSignal() : undefined;
        return version ? `/hub_api/${slug}?version=${encodeURIComponent(version)}` : `/hub_api/${slug}`;
      },
      { injector: this.injector }
    );
  }
}
