import { type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import type { Role } from "../../types";
import { Loader } from "../common";

export type AccessLevel = "PUBLIC" | Role;

interface ProtectedRouteProps {
  access: AccessLevel;
  children: ReactNode;
}

/**
 * UX/navigation convenience only. The backend remains the real
 * authorization boundary for every protected request.
 */
export function ProtectedRoute({ access, children }: ProtectedRouteProps) {
  const { status, user } = useAuthStore();

  if (access === "PUBLIC") return <>{children}</>;

  if (status === "idle" || status === "checking") {
    return <Loader label="Checking session..." />;
  }

  if (user && user.role === access) return <>{children}</>;

  return <Navigate to={ROUTES_FOR_ROLE[access]} replace />;
}

const ROUTES_FOR_ROLE: Record<Role, string> = {
  CITIZEN: "/citizen/login",
  RESCUE_TEAM: "/rescue/login",
};
