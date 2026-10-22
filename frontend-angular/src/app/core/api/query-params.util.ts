import { HttpParams } from '@angular/common/http';
import { BaseQueryParams } from './models/dataset.models';

/**
 * Converts a BaseQueryParams object into an Angular HttpParams instance.
 */
export function buildHttpParams(params?: BaseQueryParams): HttpParams {
  let httpParams = new HttpParams();
  if (!params) {
    return httpParams;
  }

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      httpParams = httpParams.set(key, String(value));
    }
  }

  return httpParams;
}
