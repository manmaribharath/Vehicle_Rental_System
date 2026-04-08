import { Navigate, useNavigate } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { LoadingSpinner } from "./LoadingSpinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (requireAdmin) {
    if (!isAdmin) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5 text-center p-6">
          <div className="h-16 w-16 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center">
            <ShieldCheck className="h-8 w-8 text-primary/60" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display font-bold text-xl text-foreground">
              Admin Access Required
            </h2>
            <p className="text-muted-foreground text-sm max-w-xs">
              This area is restricted to administrators. Please sign in with
              your admin credentials.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ to: "/admin-login" })}
            className="btn-primary flex items-center gap-2 text-sm"
            data-ocid="go-to-admin-login"
          >
            <ShieldCheck className="h-4 w-4" />
            Go to Admin Login
          </button>
        </div>
      );
    }
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
}
