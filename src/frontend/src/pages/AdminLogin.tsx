import { useNavigate } from "@tanstack/react-router";
import { Bike, Eye, EyeOff, Lock, LogIn, User } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

export function AdminLogin() {
  const { adminLogin, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already admin, redirect to dashboard
  if (isAdmin) {
    navigate({ to: "/admin" });
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password.");
      return;
    }
    setIsSubmitting(true);
    setError("");

    // Simulate async validation
    setTimeout(() => {
      const success = adminLogin(username.trim(), password);
      if (success) {
        navigate({ to: "/admin" });
      } else {
        setError("Invalid credentials. Please try again.");
        setIsSubmitting(false);
      }
    }, 400);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-background">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-primary/10 border border-primary/30 mb-1">
            <Bike className="h-7 w-7 text-primary" />
          </div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            Admin Login
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in to manage inventory and bookings
          </p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-elevated space-y-4">
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            data-ocid="admin-login-form"
          >
            {/* Username */}
            <div className="space-y-1.5">
              <label
                htmlFor="admin-username"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError("");
                  }}
                  className="input-field pl-9 w-full text-sm"
                  data-ocid="admin-username-input"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  className="input-field pl-9 pr-10 w-full text-sm"
                  data-ocid="admin-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  data-ocid="toggle-password-visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-md px-3 py-2"
                data-ocid="admin-login-error"
              >
                <Lock className="h-3.5 w-3.5 shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting || !username || !password}
              className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 disabled:opacity-50"
              data-ocid="admin-login-submit"
            >
              {isSubmitting ? (
                <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {isSubmitting ? "Signing in…" : "Sign In to Admin"}
            </button>
          </form>
        </div>

        {/* Hint */}
        <p className="text-center text-xs text-muted-foreground/60">
          This area is restricted to authorized administrators only.
        </p>
      </div>
    </div>
  );
}
