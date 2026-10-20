import { httpApi } from './http.api';
import { Tag } from '../types/tag';


export const getTags = (): Promise<Tag[]> =>
  httpApi.get<{ items: Tag[] }>('/api/v1/tags').then(({ data }) => data.items);

export const postTag = (loginPayload: Tag): Promise<Tag> =>
  httpApi.post<Tag>('/api/v1/tags', { ...loginPayload }).then(({ data }: { data: Tag }) => data);



