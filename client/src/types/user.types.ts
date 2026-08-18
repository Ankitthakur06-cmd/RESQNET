/**
 * Roles known to the frontend. These drive navigation/UX only.
 * Real authorization is enforced by the backend on every request.
 */
export type Role = "CITIZEN" | "RESCUE_TEAM";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  teamNumber?: string;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RescueLoginRequest {
  email: string;
  password: string;
  teamNumber: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface RegisterRescueRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  teamNumber: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export type AuthStatus = "idle" | "checking" | "authenticated" | "unauthenticated";

export interface AuthState {
  user: User | null;
  token: string | null;
  status: AuthStatus;
}
