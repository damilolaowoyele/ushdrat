import axios from 'axios';
import { AxiosError } from 'axios';
import { ApiError } from './ApiError';
import { readToken } from '../services/localStorage.service';

const baseURL =
  process.env.NODE_ENV === 'development'
    ? 'http://localhost:5080'
    : process.env.REACT_APP_BASE_URL;

export const httpApi = axios.create({
  baseURL,
  withCredentials: true,
});

export const API_VERSION = '/api/v1';


// export const httpApi = axios.create({
//   baseURL: process.env.REACT_APP_BASE_URL || 'http://localhost:5080', // '/app', 
//   withCredentials: true,
// });

httpApi.interceptors.request.use((config) => {
  config.headers = config.headers || {};
  // set credentials to true for CORS requests
  config.withCredentials = true;
  (config.headers as any).set('Authorization', `Bearer ${readToken()}`);

  return config;
});

httpApi.interceptors.response.use(undefined, (error: AxiosError) => {
  const errorData = error.response?.data as ApiErrorData;
  throw new ApiError<ApiErrorData>(errorData?.message || error.message, errorData);
});

export interface ApiErrorData {
  message: string;
}
