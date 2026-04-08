import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "@tanstack/react-router";
import {
  Bike,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Info,
  LogOut,
  Shield,
  ShieldCheck,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useBookings } from "../hooks/useBookings";

function truncatePrincipal(principal: string): string {
  if (principal.length <= 20) return principal;
  return `${principal.slice(0, 12)}...${principal.slice(-6)}`;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent: "green" | "orange" | "muted";
}

function StatCard({ icon, label, value, accent }: StatCardProps) {
  const accentText =
    accent === "green"
      ? "text-primary"
      : accent === "orange"
        ? "text-accent"
        : "text-muted-foreground";
  const accentBg =
    accent === "green"
      ? "bg-primary/10 border-primary/30"
      : accent === "orange"
        ? "bg-accent/10 border-accent/30"
        : "bg-muted/20 border-border";
  const iconBg =
    accent === "green"
      ? "bg-primary/20"
      : accent === "orange"
        ? "bg-accent/20"
        : "bg-muted/40";

  return (
    <div className={`card-elevated p-4 flex flex-col gap-2 ${accentBg}`}>
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconBg}`}
      >
        <span className={accentText}>{icon}</span>
      </div>
      <div>
        <p className={`text-xl font-display font-bold ${accentText}`}>
          {value}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
          {label}
        </p>
      </div>
    </div>
  );
}

export function Profile() {
  const navigate = useNavigate();
  const { principalId, isAdmin, logout } = useAuth();
  const { userBookings } = useBookings(principalId);
  const [copied, setCopied] = useState(false);

  const totalBookings = userBookings.length;
  const activeBookings = userBookings.filter(
    (b) => b.status === "confirmed" || b.status === "active",
  ).length;
  const completedBookings = userBookings.filter(
    (b) => b.status === "completed",
  ).length;

  const handleCopy = async () => {
    if (!principalId) return;
    try {
      await navigator.clipboard.writeText(principalId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // silent
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Profile Hero */}
      <div className="bg-card border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-10 flex flex-col items-center gap-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="w-20 h-20 rounded-full bg-primary/20 border-2 border-primary/50 flex items-center justify-center"
          >
            <User className="w-9 h-9 text-primary" />
          </motion.div>

          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.35 }}
            className="text-center"
          >
            <h1 className="text-2xl font-display font-bold text-foreground">
              My Profile
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Internet Identity account
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.35 }}
            className="flex items-center gap-2 flex-wrap justify-center"
          >
            <Badge className="badge-green gap-1.5 py-1 px-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified
            </Badge>
            {isAdmin && (
              <Badge className="badge-orange gap-1.5 py-1 px-3">
                <Shield className="w-3.5 h-3.5" />
                Admin
              </Badge>
            )}
          </motion.div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        {/* Principal ID */}
        <motion.section
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.35 }}
        >
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            Principal ID
          </h2>
          <div className="card-elevated p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p
                className="font-mono text-sm text-foreground truncate"
                title={principalId ?? ""}
              >
                {principalId ? truncatePrincipal(principalId) : "—"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Your unique on-chain identity
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              data-ocid="profile-copy-principal"
              className="shrink-0 gap-1.5 border-border text-muted-foreground hover:text-foreground transition-smooth"
              aria-label="Copy principal ID"
            >
              {copied ? (
                <CheckCheck className="w-4 h-4 text-primary" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </motion.section>

        {/* Booking Stats */}
        <motion.section
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.35 }}
        >
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            Booking Stats
          </h2>
          <div
            className="grid grid-cols-3 gap-3"
            data-ocid="profile-stats-grid"
          >
            <StatCard
              icon={<Bike className="w-5 h-5" />}
              label="Total Bookings"
              value={totalBookings}
              accent="muted"
            />
            <StatCard
              icon={<Clock className="w-5 h-5" />}
              label="Active"
              value={activeBookings}
              accent="green"
            />
            <StatCard
              icon={<CheckCircle2 className="w-5 h-5" />}
              label="Completed"
              value={completedBookings}
              accent="orange"
            />
          </div>
        </motion.section>

        {/* Quick Links */}
        <motion.section
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.42, duration: 0.35 }}
        >
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            Navigate
          </h2>
          <div className="card-elevated overflow-hidden">
            <button
              type="button"
              onClick={() => navigate({ to: "/bookings" })}
              className="w-full flex items-center justify-between px-4 py-3 text-sm text-foreground transition-smooth hover:bg-secondary"
              data-ocid="profile-nav-bookings"
            >
              <div className="flex items-center gap-3">
                <Bike className="h-4 w-4 text-primary" />
                My Bookings
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate({ to: "/admin" })}
                className="w-full flex items-center justify-between px-4 py-3 text-sm text-foreground transition-smooth hover:bg-secondary border-t border-border"
                data-ocid="profile-nav-admin"
              >
                <div className="flex items-center gap-3">
                  <Shield className="h-4 w-4 text-accent" />
                  Admin Dashboard
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </motion.section>

        {/* Account */}
        <motion.section
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.35 }}
        >
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            Account
          </h2>
          <div className="card-elevated p-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Internet Identity
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Signed in with a decentralised identity — no password needed.
                </p>
              </div>
            </div>

            <Separator className="bg-border" />

            <Button
              className="w-full gap-2 bg-accent/20 text-accent border border-accent/40 hover:bg-accent hover:text-accent-foreground transition-smooth font-semibold"
              onClick={logout}
              data-ocid="profile-logout-btn"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </motion.section>

        {/* About BikeRide */}
        <motion.section
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.35 }}
        >
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            About BikeRide
          </h2>
          <div className="card-elevated p-5 space-y-3 bg-muted/20 border-border">
            <div className="flex items-center gap-2">
              <Bike className="w-5 h-5 text-primary" />
              <span className="text-base font-display font-bold text-foreground">
                BikeRide
              </span>
              <Badge className="badge-green text-[10px] py-0.5 px-2">
                v1.0
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              BikeRide is a premium bike rental platform that delivers quality
              rides straight to your doorstep. Choose from our curated fleet of
              mountain bikes, road bikes, and electric models — book in minutes,
              ride without limits.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                "Doorstep Delivery",
                "Flexible Durations",
                "Secure Payments",
                "Real-time Availability",
              ].map((feat) => (
                <span
                  key={feat}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-secondary text-xs text-secondary-foreground font-medium"
                >
                  <Info className="w-3 h-3 text-primary" />
                  {feat}
                </span>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Branding footer */}
        <p className="text-center text-xs text-muted-foreground pb-4">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
