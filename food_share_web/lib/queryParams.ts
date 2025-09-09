/**
 * Utility functions for building query parameters
 */

export interface QueryParamMapping {
  key: string;
  value: string | number | boolean | undefined | null;
}

export interface ArrayParamMapping {
  key: string;
  value: string | string[] | undefined;
}

/**
 * Build URLSearchParams from a mapping array
 */
export function buildQueryParams(mappings: QueryParamMapping[]): URLSearchParams {
  const params = new URLSearchParams();
  
  mappings.forEach(({ key, value }) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, value.toString());
    }
  });
  
  return params;
}

/**
 * Append array parameters to URLSearchParams
 */
export function appendArrayParams(
  params: URLSearchParams, 
  key: string, 
  value: string | string[] | undefined
): void {
  if (!value) return;
  
  const arrayValue = Array.isArray(value) ? value : [value];
  arrayValue.forEach(item => {
    if (item) params.append(key, item);
  });
}

/**
 * Build query parameters from an object with type safety
 */
export function buildParamsFromObject<T extends Record<string, unknown>>(
  obj: T,
  mappings: Partial<Record<keyof T, string>>
): URLSearchParams {
  const params = new URLSearchParams();
  
  Object.entries(mappings).forEach(([objKey, paramKey]) => {
    const value = obj[objKey as keyof T];
    if (value !== undefined && value !== null && value !== '' && paramKey) {
      params.append(paramKey, value.toString());
    }
  });
  
  return params;
}

/**
 * Clean and validate query parameters
 */
export function cleanQueryParams(params: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  });
  
  return cleaned;
}
