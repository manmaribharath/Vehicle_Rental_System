import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bike,
  BookOpen,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { BottomNav } from "./BottomNav";

interface LayoutProps {
  children: React.ReactNode;
}

const DESKTOP_NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/bookings", label: "My Bookings", icon: BookOpen },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/admin", label: "Admin", icon: LayoutDashboard },
] as const;

export function Layout({ children }: LayoutProps) {
  const { isAuthenticated, isAdmin, login, logout, adminLogout, principalId } =
    useAuth();
  const { location } = useRouterState();
  const pathname = location.pathname;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const shortId = principalId
    ? `${principalId.slice(0, 5)}...${principalId.slice(-3)}`
    : "";

  const handleAdminLogout = () => {
    adminLogout();
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header
        className="sticky top-0 z-40 bg-card border-b border-border shadow-sm"
        data-ocid="header"
      >
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0"
            data-ocid="header-logo"
          >
            <div className="flex items-center justify-center h-7 w-7 rounded-sm bg-primary">
              <Bike className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-foreground text-sm tracking-tight hidden sm:block">
              BikeRide<span className="text-primary">.</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 flex-1 justify-center">
            {DESKTOP_NAV.filter((item) => item.to !== "/admin" || isAdmin).map(
              ({ to, label, icon: Icon }) => {
                const isActive =
                  to === "/" ? pathname === "/" : pathname.startsWith(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-sm font-medium transition-smooth ${
                      isActive
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    }`}
                    data-ocid={`nav-${label.toLowerCase().replace(" ", "-")}`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              },
            )}
          </nav>

          {/* Auth actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Admin badge + logout */}
            {isAdmin && (
              <div className="flex items-center gap-2">
                <span className="hidden sm:flex items-center gap-1 text-xs text-primary font-medium bg-primary/10 border border-primary/25 px-2 py-1 rounded-sm">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="flex items-center gap-1.5 btn-secondary text-xs px-3 py-1.5 border-primary/30 text-primary hover:bg-primary/10"
                  data-ocid="admin-logout-btn"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Admin Logout</span>
                </button>
              </div>
            )}

            {/* Regular user auth */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:block text-xs text-muted-foreground font-mono bg-secondary px-2 py-1 rounded-sm">
                  {shortId}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center gap-1.5 btn-secondary text-xs px-3 py-1.5"
                  data-ocid="logout-btn"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {!isAdmin && (
                  <Link
                    to="/admin-login"
                    className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-smooth px-2 py-1.5"
                    data-ocid="admin-login-link"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={login}
                  className="flex items-center gap-1.5 btn-primary text-xs px-3 py-1.5"
                  data-ocid="login-btn"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </button>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              type="button"
              className="md:hidden p-1.5 rounded-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-smooth"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              data-ocid="mobile-menu-toggle"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-card border-t border-border py-2 px-4 space-y-1 animate-slide-up">
            {DESKTOP_NAV.filter((item) => item.to !== "/admin" || isAdmin).map(
              ({ to, label, icon: Icon }) => {
                const isActive =
                  to === "/" ? pathname === "/" : pathname.startsWith(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-sm text-sm font-medium transition-smooth ${
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              },
            )}
            {/* Admin login link in mobile menu when not admin */}
            {!isAdmin && (
              <Link
                to="/admin-login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-sm text-sm font-medium text-muted-foreground hover:text-primary transition-smooth"
                data-ocid="mobile-admin-login-link"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Login
              </Link>
            )}
            {/* Admin logout in mobile menu when admin */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleAdminLogout();
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-sm text-sm font-medium text-primary hover:bg-primary/10 transition-smooth"
                data-ocid="mobile-admin-logout-btn"
              >
                <LogOut className="h-4 w-4" />
                Admin Logout
              </button>
            )}
          </div>
        )}
      </header>

      {/* Main */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Footer (desktop) */}
      <footer
        className="hidden md:block bg-card border-t border-border py-4"
        data-ocid="footer"
      >
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Bike className="h-3.5 w-3.5 text-primary" />
            <span>BikeRide Rentals — Bikes delivered to your door</span>
          </div>
          <span>
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </span>
        </div>
      </footer>

      {/* Mobile bottom nav */}
      <BottomNav />
    </div>
  );
}
