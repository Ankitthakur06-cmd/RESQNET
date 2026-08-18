export type Role = "CITIZEN" | "RESCUE_TEAM";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  teamNumber?: string;
  createdAt: string;
}

export interface RegisterRequestBody {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface RegisterRescueRequestBody {
  name: string;
  email: string;
  password: string;
  phone?: string;
  teamNumber: string;
}

export interface LoginRequestBody {
  email: string;
  password: string;
}

export interface RescueLoginRequestBody {
  email: string;
  password: string;
  teamNumber: string;
}

export interface AuthResponsePayload {
  user: PublicUser;
  token: string;
}

export interface JwtPayload {
  sub: string;
  role: Role;
}
