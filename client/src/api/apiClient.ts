import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import { env } from "../utils/env";
import type { ApiError, ApiResponse, BackendEnvelope } from "../types";

/**
 * Single Axios instance for the whole app. Every `*Api.ts` file
 * should import THIS client rather than calling axios directly, so
 * base URL, headers, auth, and error shape stay consistent.
 */
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

/**
 * Token getter is injected rather than imported directly from
 * authStore, to avoid a circular import between the store and the
 * API layer. `store/authStore.ts` calls `setAuthTokenGetter` once
 * on init.
 */
let getToken: () => string | null = () => null;

export function setAuthTokenGetter(getter: () => string | null): void {
  getToken = getter;
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Normalizes any Axios/network failure into our shared ApiError shape. */
export function toApiError(error: unknown): ApiError {
  const axiosError = error as AxiosError<{ message?: string; code?: string }>;

  if (axiosError?.response) {
    return {
      code: axiosError.response.data?.code ?? `HTTP_${axiosError.response.status}`,
      message: axiosError.response.data?.message ?? "Request failed. Please try again.",
      details: axiosError.response.data,
    };
  }

  if (axiosError?.request) {
    return {
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Check your connection and try again.",
    };
  }

  return {
    code: "UNKNOWN_ERROR",
    message: axiosError?.message ?? "Something went wrong.",
  };
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(toApiError(error)),
);

/** True if `value` already has the shape produced by `toApiError`. */
function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    "message" in value
  );
}

/**
 * Every RESQNET backend response is wrapped as
 * `{ success, data, requestId, timestamp }`. This helper is the
 * single place that unwraps that envelope into our internal
 * `ApiResponse<T>` shape, so `authApi`, `disasterApi`, `sosApi`,
 * `shelterApi`, and `medicalApi` all share one unwrap + error-
 * normalization path instead of each re-implementing it (or
 * accidentally treating the envelope itself as the payload).
 *
 * Usage: `apiRequest<AuthResponse>(apiClient.post("/auth/login", payload))`
 */
export async function apiRequest<T>(
  request: Promise<AxiosResponse<BackendEnvelope<T>>>,
): Promise<ApiResponse<T>> {
  try {
    const { data: envelope } = await request;

    if (!envelope.success) {
      return {
        success: false,
        data: null,
        error: {
          code: "BACKEND_ERROR",
          message: "The server reported the request did not succeed.",
          details: envelope,
        },
      };
    }

    return { success: true, data: envelope.data };
  } catch (error) {
    // The response interceptor above already runs every HTTP/network
    // failure through toApiError before it reaches here, so `error`
    // is normally already an ApiError. Pass it through as-is rather
    // than re-wrapping it, which would otherwise discard the real
    // error code and collapse it to UNKNOWN_ERROR.
    return {
      success: false,
      data: null,
      error: isApiError(error) ? error : toApiError(error),
    };
  }
}
