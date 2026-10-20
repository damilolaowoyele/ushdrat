import { httpApi } from './http.api';
import { Category } from '../types/category';

// export const getCategories = (): Promise<Category[]> =>
//   httpApi.get<Category[]>('/api/v1/categories').then(({ data }: { data: Category[] }) => data);

export const getCategories = (): Promise<Category[]> =>
  httpApi.get<{ items: Category[] }>('/api/v1/categories').then(({ data }) => data.items);

export const postCategory = (loginPayload: Category): Promise<Category> =>
  httpApi.post<Category>('/api/v1/categories', { ...loginPayload }).then(({ data }: { data: Category }) => data);
