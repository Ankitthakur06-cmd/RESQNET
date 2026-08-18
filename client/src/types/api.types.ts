/**
 * Generic envelope every API layer function should resolve to.
 * Keeping this consistent means UI components only ever branch on
 * `success`, regardless of which backend endpoint they called.
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message?: string;
  error?: ApiError;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

/**
 * Raw wire shape returned by every RESQNET backend endpoint. This is
 * NOT the same type as `ApiResponse<T>` above — `BackendEnvelope<T>`
 * is what Axios actually receives on the wire; `ApiResponse<T>` is
 * our normalized internal shape after unwrapping it (see
 * `apiRequest` in `api/apiClient.ts`). Every `*Api.ts` file should
 * type its Axios calls against `BackendEnvelope<T>`, never against
 * the unwrapped `T` directly, or the payload gets double-wrapped.
 */
export interface BackendEnvelope<T> {
  success: boolean;
  data: T;
  requestId?: string;
  timestamp?: string;
}
