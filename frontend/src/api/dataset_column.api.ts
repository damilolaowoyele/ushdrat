import { Column } from '../types/dataset';
import { httpApi } from './http.api';

export const getVersionColumns = (versionId: number): Promise<any> =>
  httpApi.get<any>(`/api/v1/columns/${versionId}`)
    .then(({ data }: { data: any }) => data);


export const updateDatasetColumn = (columnId: number, payload: Column): Promise<any> =>
  httpApi.put<any>(`/api/v1/columns/${columnId}`, payload)
    .then(({ data }: { data: any }) => data);


export const deleteDatasetColumn = (columnId: number): Promise<any> =>
  httpApi.delete<any>(`/api/v1/columns/${columnId}`)
    .then(({ data }: { data: any }) => data);