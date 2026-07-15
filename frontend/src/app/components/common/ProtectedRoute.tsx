import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth, homePathForRole } from "@/app/context/AuthContext";
import type { Role } from "@/app/types";
import { LoadingState } from "./LoadingState";

export function ProtectedRoute({
  children,
  roles,
}: {
  children: ReactNode;
  roles?: Role[];
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingState />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }
  return <>{children}</>;
}
