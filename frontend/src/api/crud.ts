import type { AxiosError, AxiosResponse } from 'axios';
import { httpApi } from './http.api';


/**
 * Generic CRUD operations for any model.
 * @param {string} url - The name of the model, e.g., 'users', 'products'.
 */
// function crudService<T>(url: string) {
//   // const url = `${BASE_URL}/${model}`;

//   return {
//     // Create
//     create: (data: Partial<T>): Promise<T> =>
//       httpApi.post<T>(url, data).then((res: AxiosResponse<T>) => res.data),

//     // Get all
//     getAll: (): Promise<T[]> =>
//       httpApi.get<T[]>(url).then((res: AxiosResponse<T[]>) => res.data),

//     // Get by ID
//     getById: (id: string | number): Promise<T> =>
//       httpApi.get<T>(`${url}/${id}`).then((res: AxiosResponse<T>) => res.data),

//     // Update
//     update: (id: string | number, data: Partial<T>): Promise<T> =>
//       httpApi.put<T>(`${url}/${id}`, data).then((res: AxiosResponse<T>) => res.data),

//     // Delete
//     remove: (id: string | number): Promise<void> =>
//       httpApi.delete<void>(`${url}/${id}`).then(() => undefined),
//   };
// };

export interface PaginatedResponse<T> {
  total: number;
  page: number;
  pagesize: number;
  items: T[];
}

function crudService<T>(url: string) {
  // Helper to handle errors and return AxiosError object
  const handleError = (error: unknown) => {
    if (error && typeof error === 'object' && 'isAxiosError' in error) {
      return Promise.reject(error as AxiosError);
    }
    return Promise.reject(error);
  };

  return {
    // Create
    create: (data: Partial<T>): Promise<T> =>
      httpApi.post<T>(url, data)
        .then((res: AxiosResponse<T>) => res.data)
        .catch(handleError),
    // Create
    
    postFile: (data: Partial<T> | FormData): Promise<T> => {
        const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
        return httpApi.post<T>(
          url,
          data,
          isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
        )
          .then((res: AxiosResponse<T>) => res.data)
          .catch(handleError);
      },
      


    //Get all
    getAllUnpaginated: (queryString?: string): Promise<T[]> =>
      httpApi.get<T[]>(queryString ? `${url}?${queryString}` : url)
        .then((res: AxiosResponse<T[]>) => res.data)
        .catch(handleError),
        
        // Get all (paginated)
    getAll: (queryString?: string): Promise<PaginatedResponse<T>> =>
      httpApi.get<PaginatedResponse<T>>(queryString ? `${url}?${queryString}` : url)
        .then((res: AxiosResponse<PaginatedResponse<T>>) => res.data)
        .catch(handleError),

    // Get by ID
    getById: (id: string | number, queryString?: string): Promise<T> =>
      httpApi.get<T>(`${url}/${id}${queryString ? `?${queryString}` : ''}`)
        .then((res: AxiosResponse<T>) => res.data)
        .catch(handleError),

    // Update
    update: (id: string | number, data: Partial<T>): Promise<T> =>
      httpApi.put<T>(`${url}/${id}`, data)
        .then((res: AxiosResponse<T>) => res.data)
        .catch(handleError),

    putFile: (id: string | number, data: Partial<T> | FormData): Promise<T> =>
      httpApi.put<T>(`${url}/${id}`, data, typeof FormData !== "undefined" && data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)
        .then((res: AxiosResponse<T>) => res.data)
        .catch(handleError),

    // Delete
    remove: (id: string | number): Promise<void> =>
      httpApi.delete<void>(`${url}/${id}`)
        .then(() => undefined)
        .catch(handleError),
  };
}

export default crudService;