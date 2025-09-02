// Generic API response wrapper for API responses like ResponseResult<T>
export interface ResponseResult<T> {
  data: T;
  succeeded: boolean;
  message?: string;
  errors?: string[];
}
