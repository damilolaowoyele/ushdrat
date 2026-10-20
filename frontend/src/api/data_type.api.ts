import { httpApi } from './http.api';
import { DataType } from '../types/data_type';

export const getDataTypes = (): Promise<DataType[]> =>
  httpApi.get<{ items: DataType[] }>('/api/v1/data_types').then(({ data }) => data.items);


