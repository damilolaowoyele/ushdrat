import { httpApi } from './http.api';
import { Dataset, DatasetDetails, DatasetEdit } from '../types/dataset';


// export const getDatasets = (query?: string): Promise<Dataset[]> =>
//   httpApi.get<Dataset[]>('/api/v1/dataset_search').then(({ data }: { data: Dataset[] }) => data);
export const getDatasets = (query?: string, categories?: number[], page?: number, pageSize?: number): Promise<any> => {
  if (!page) page = 1;
  if (!pageSize) pageSize = 24;
  const endpoint = query && query.trim() !== '' 
    ? `/api/v1/datasets?search=${encodeURIComponent(query)}&page=${page}&page_size=${pageSize}` 
    : '/api/v1/datasets?page=' + page + '&page_size=' + pageSize;

  if (categories && categories.length > 0 && query && query.trim() !== '') {
    // const categoryQuery = categories.map((cat) => `categories=${cat}`).join(',');
    const categoryQuery = categories.map((cat) => `categories=${cat}`).join('&');
    return httpApi.get<Dataset[]>(`${endpoint}&${categoryQuery}`).then(({ data }: { data: Dataset[] }) => data);
  }
  else if (categories && categories.length > 0) {
    //join categories with comma
    const cat_joined = categories.map((cat) => `categories=${cat}`).join('&');// categories.map((cat) => `${cat}`).join(',');
    const categoryQuery =  `${cat_joined}`;//categories.map((cat) => `categories=${cat}`).join(',');
    return httpApi.get<Dataset[]>(`${endpoint}?${categoryQuery}`).then(({ data }: { data: Dataset[] }) => data);
  }

  return httpApi.get<Dataset[]>(endpoint).then(({ data }: { data: Dataset[] }) => data);
};

export const getDataset = (id: number): Promise<Dataset> =>
  httpApi.get<Dataset>('/api/v1/datasets/' + id).then(({ data }: { data: Dataset }) => data);


export const getDatasetDetails = (slug: string | number, version?: string): Promise<DatasetDetails> =>{
  if (version) {
    return httpApi.get<DatasetDetails>(`/hub_api/${slug}?version=${version}`)
      .then(({ data }: { data: DatasetDetails }) => data);
}
 return httpApi.get<DatasetDetails>('/hub_api/' + slug).then(({ data }: { data: DatasetDetails }) => data);
}

export const postDataset = (loginPayload: Record<string, any>): Promise<Record<string, any> > =>
  httpApi.post<Record<string, any>>('/hub_api', { ...loginPayload }).then(({ data }: { data: Record<string, any> }) => data);

// export const getUserDatasets = (query?: string, categories?: number[], page?: number, pageSize?: number): Promise<any> => {
//   if (!page) page = 1;
//   if (!pageSize) pageSize = 24;

//   let endpoint = query && query.trim() !== ''
//     ? `/api/v1/dataset_search?search=${query}&user_id=me&page=${page}&page_size=${pageSize}`
//     : `/api/v1/dataset_search?user_id=me&page=${page}&page_size=${pageSize}`;

//     if (categories && categories.length > 0) {
//       const cat_joined = categories.map((cat) => `${cat}`).join(',');
//       const categoryQuery =  `categories=${cat_joined}`;
//       endpoint = `${endpoint}&${categoryQuery}`;
//     }

//     return httpApi.get<Dataset[]>(endpoint).then(({ data }: { data: Dataset[] }) => data);
//   };

  // export const getUserDatasets = (query?: string, categories?: number[], page?: number, pageSize?: number): Promise<any> => {
  // if (!page) page = 1;
  // if (!pageSize) pageSize = 24;

  // let endpoint = query && query.trim() !== ''
  //   ? `/api/v1/dataset_search?search=${query}&user_id=me&page=${page}&page_size=${pageSize}`
  //   : `/api/v1/dataset_search?user_id=me&page=${page}&page_size=${pageSize}`;

  //   if (categories && categories.length > 0) {
  //     const cat_joined = categories.map((cat) => `${cat}`).join(',');
  //     const categoryQuery =  `categories=${cat_joined}`;
  //     endpoint = `${endpoint}&${categoryQuery}`;
  //   }

  //   return httpApi.get<Dataset[]>(endpoint).then(({ data }: { data: Dataset[] }) => data);
  // };


    export const getUserDatasets = (query?: string, categories?: number[], page?: number, pageSize?: number): Promise<any> => {
  if (!page) page = 1;
  if (!pageSize) pageSize = 24;

  let endpoint = query && query.trim() !== ''
    ? `/api/v1/datasets?search=${query}&user_id=me&page=${page}&page_size=${pageSize}`
    : `/api/v1/datasets?user_id=me&page=${page}&page_size=${pageSize}`;

    if (categories && categories.length > 0) {
      const cat_joined = categories.map((cat) => `${cat}`).join(',');
      const categoryQuery =  `categories=${cat_joined}`;
      endpoint = `${endpoint}&${categoryQuery}`;
    }

    return httpApi.get<Dataset[]>(endpoint).then(({ data }: { data: Dataset[] }) => data);
  };

export const getEditDataset = (id: number): Promise<DatasetEdit> =>
  httpApi.get<DatasetEdit>('/api/v1/datasets/' + id).then(({ data }: { data: DatasetEdit }) => data);


// update dataset files
export const addDatasetFile = (payload: undefined): Promise<undefined> =>
  httpApi.post<undefined>('/api/v1/dataset_files', payload ).then(({ data }: { data: undefined }) => data);


export const updateDataset = (id: number, payload: DatasetEdit): Promise<DatasetEdit> =>
  httpApi.put<DatasetEdit>(`/api/v1/datasets/${id}`, payload).then(({ data }: { data: DatasetEdit }) => data);


