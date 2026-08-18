import { apiClient, apiRequest } from "./apiClient";
import type {
  ApiResponse,
  AuthResponse,
  BackendEnvelope,
  LoginRequest,
  RegisterRequest,
  RegisterRescueRequest,
  RescueLoginRequest,
  User,
} from "../types";

export const authApi = {
  async login(payload: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    return apiRequest<AuthResponse>(
      apiClient.post<BackendEnvelope<AuthResponse>>("/auth/login", payload),
    );
  },

  async loginCitizen(payload: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    return apiRequest<AuthResponse>(
      apiClient.post<BackendEnvelope<AuthResponse>>("/auth/login/citizen", payload),
    );
  },

  async loginRescue(payload: RescueLoginRequest): Promise<ApiResponse<AuthResponse>> {
    return apiRequest<AuthResponse>(
      apiClient.post<BackendEnvelope<AuthResponse>>("/auth/login/rescue", payload),
    );
  },

  async register(payload: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
    return apiRequest<AuthResponse>(
      apiClient.post<BackendEnvelope<AuthResponse>>("/auth/register", payload),
    );
  },

  async registerRescue(payload: RegisterRescueRequest): Promise<ApiResponse<AuthResponse>> {
    return apiRequest<AuthResponse>(
      apiClient.post<BackendEnvelope<AuthResponse>>("/auth/register/rescue", payload),
    );
  },

  async restoreSession(): Promise<ApiResponse<User>> {
    return apiRequest<User>(apiClient.get<BackendEnvelope<User>>("/me"));
  },

  async logout(): Promise<ApiResponse<null>> {
    return apiRequest<null>(apiClient.post<BackendEnvelope<null>>("/auth/logout"));
  },
};
