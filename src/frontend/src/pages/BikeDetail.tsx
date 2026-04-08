import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bike,
  Calendar,
  CalendarDays,
  CheckCircle,
  Clock,
  LogIn,
  MapPin,
  Minus,
  Plus,
  Star,
  XCircle,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { useBikes } from "../hooks/useBikes";
import type { RentalDuration } from "../types";

interface TierConfig {
  id: RentalDuration;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  calcPrice: (days: number, dailyRate: number) => number;
}

const TIERS: TierConfig[] = [
  {
    id: "12h",
    label: "12 Hours",
    sublabel: "Half-day ride",
    icon: <Clock className="w-5 h-5" />,
    calcPrice: (_d, rate) => Math.round(rate * 0.6),
  },
  {
    id: "24h",
    label: "24 Hours",
    sublabel: "Full day ride",
    icon: <Calendar className="w-5 h-5" />,
    calcPrice: (_d, rate) => rate,
  },
  {
    id: "multiday",
    label: "Multi-day",
    sublabel: "Extended trip",
    icon: <CalendarDays className="w-5 h-5" />,
    calcPrice: (days, rate) => rate * days,
  },
];

export function BikeDetail() {
  const { id } = useParams({ strict: false });
  const navigate = useNavigate();
  const { getBike } = useBikes();
  const { isAuthenticated, isLoading, login } = useAuth();

  const [selectedTier, setSelectedTier] = useState<RentalDuration>("24h");
  const [multiDays, setMultiDays] = useState(3);

  const bike = id ? getBike(id) : undefined;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!bike) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-4">
        <Bike className="w-16 h-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold font-display text-foreground">
          Bike not found
        </h2>
        <p className="text-muted-foreground text-center text-sm">
          This bike may have been removed or the link is invalid.
        </p>
        <Button variant="outline" onClick={() => navigate({ to: "/" })}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to listings
        </Button>
      </div>
    );
  }

  const isOutOfStock = bike.availableStock === 0;
  const stockPercent = Math.round(
    (bike.availableStock / bike.totalStock) * 100,
  );
  const currentTier = TIERS.find((t) => t.id === selectedTier)!;
  const effectiveDays = selectedTier === "multiday" ? multiDays : 1;
  const totalPrice = currentTier.calcPrice(effectiveDays, bike.dailyRate);

  function handleBookNow() {
    const params = new URLSearchParams({
      bikeId: bike!.id,
      duration: selectedTier,
      ...(selectedTier === "multiday" ? { days: String(multiDays) } : {}),
    });
    navigate({ to: `/checkout?${params.toString()}` });
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Back nav */}
      <div className="bg-card border-b border-border px-4 py-3">
        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-smooth text-sm"
          data-ocid="bike-detail-back"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all bikes
        </button>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LEFT — Image + Meta */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-5"
          >
            {/* Hero image */}
            <div className="relative rounded-xl overflow-hidden bg-card border border-border aspect-[4/3]">
              <img
                src={bike.image}
                alt={bike.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="badge-orange">{bike.category}</span>
                {isOutOfStock && (
                  <span className="inline-flex items-center px-2 py-1 rounded-sm bg-destructive/20 text-destructive font-semibold text-xs">
                    Out of Stock
                  </span>
                )}
              </div>
              <div className="absolute bottom-3 right-3">
                <div className="flex items-center gap-1 bg-background/80 backdrop-blur-sm rounded-md px-2 py-1">
                  <Star className="w-3.5 h-3.5 text-accent fill-accent" />
                  <span className="text-xs font-semibold text-foreground">
                    4.8
                  </span>
                </div>
              </div>
            </div>

            {/* Bike name + description */}
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold font-display text-foreground leading-tight">
                {bike.name}
              </h1>
              <p className="mt-1.5 text-muted-foreground leading-relaxed text-sm">
                {bike.description}
              </p>
            </div>

            {/* Stock indicator */}
            <div
              className="card-elevated p-4 space-y-2"
              data-ocid="bike-stock-indicator"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  {isOutOfStock ? (
                    <XCircle className="w-4 h-4 text-destructive" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-primary" />
                  )}
                  Availability
                </span>
                <span
                  className={
                    isOutOfStock
                      ? "text-destructive font-semibold"
                      : "text-primary font-semibold"
                  }
                >
                  {isOutOfStock
                    ? "No bikes available"
                    : `${bike.availableStock} of ${bike.totalStock} bikes available`}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${stockPercent}%` }}
                />
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3" />
                Delivered to your address within 2 hours
              </div>
            </div>

            {/* Features */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Key Features
              </p>
              <div className="flex flex-wrap gap-2">
                {bike.features.map((f) => (
                  <Badge
                    key={f}
                    variant="outline"
                    className="text-xs border-border text-foreground"
                  >
                    <Zap className="w-3 h-3 mr-1 text-primary" />
                    {f}
                  </Badge>
                ))}
              </div>
            </div>
          </motion.div>

          {/* RIGHT — Booking panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="space-y-5"
          >
            {/* Rate + tier selection */}
            <div className="card-elevated p-5 space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-3xl font-bold font-display text-primary">
                    ₹{bike.dailyRate.toLocaleString()}
                  </span>
                  <span className="text-muted-foreground text-sm ml-1">
                    /day
                  </span>
                </div>
                <span className="badge-green">Free delivery</span>
              </div>

              <Separator className="bg-border" />

              {/* Tier buttons */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                  Select Duration
                </p>
                <div className="space-y-2" data-ocid="rental-tier-group">
                  {TIERS.map((tier) => {
                    const isSelected = selectedTier === tier.id;
                    const tierPrice = tier.calcPrice(
                      tier.id === "multiday" ? multiDays : 1,
                      bike.dailyRate,
                    );
                    return (
                      <button
                        type="button"
                        key={tier.id}
                        onClick={() => setSelectedTier(tier.id)}
                        data-ocid={`rental-tier-${tier.id}`}
                        className={[
                          "w-full flex items-center justify-between p-3.5 rounded-lg border-2 transition-smooth text-left",
                          isSelected
                            ? "border-primary bg-primary/10"
                            : "border-border bg-card hover:border-primary/40",
                        ].join(" ")}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={
                              isSelected
                                ? "text-primary"
                                : "text-muted-foreground"
                            }
                          >
                            {tier.icon}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`font-semibold text-sm ${isSelected ? "text-primary" : "text-foreground"}`}
                            >
                              {tier.label}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {tier.sublabel}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-sm font-bold shrink-0 ml-2 ${isSelected ? "text-primary" : "text-foreground"}`}
                        >
                          ₹{tierPrice.toLocaleString()}
                          {tier.id === "multiday" && (
                            <span className="text-xs font-normal text-muted-foreground">
                              /day
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi-day day counter */}
              {selectedTier === "multiday" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.2 }}
                  className="p-4 rounded-lg bg-muted/40 border border-border"
                  data-ocid="multiday-day-input"
                >
                  <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                    Number of Days
                  </p>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setMultiDays((d) => Math.max(1, d - 1))}
                      disabled={multiDays <= 1}
                      aria-label="Decrease days"
                      className="w-9 h-9 rounded-md border border-border bg-card flex items-center justify-center text-foreground hover:border-primary hover:text-primary transition-smooth disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <div className="flex-1 text-center">
                      <span className="text-2xl font-bold font-display text-primary">
                        {multiDays}
                      </span>
                      <span className="text-muted-foreground text-sm ml-1">
                        {multiDays === 1 ? "day" : "days"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMultiDays((d) => Math.min(30, d + 1))}
                      disabled={multiDays >= 30}
                      aria-label="Increase days"
                      className="w-9 h-9 rounded-md border border-border bg-card flex items-center justify-center text-foreground hover:border-primary hover:text-primary transition-smooth disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    ₹{bike.dailyRate.toLocaleString()} × {multiDays}{" "}
                    {multiDays === 1 ? "day" : "days"}
                  </p>
                </motion.div>
              )}

              {/* Total price */}
              <motion.div
                key={`${selectedTier}-${multiDays}`}
                initial={{ scale: 0.97, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="p-4 rounded-xl border-2 border-primary/40 bg-primary/5"
                data-ocid="total-price-display"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">
                      Total Amount
                    </p>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      {currentTier.label}
                      {selectedTier === "multiday"
                        ? ` · ${multiDays} days`
                        : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold font-display text-primary">
                      ₹{totalPrice.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      incl. delivery
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Auth gate / Book Now CTA */}
            {!isAuthenticated ? (
              <div
                className="card-elevated p-6 text-center space-y-4"
                data-ocid="login-required-prompt"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto">
                  <LogIn className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground font-display">
                    Login Required
                  </p>
                  <p className="text-muted-foreground text-sm mt-1">
                    Sign in with Internet Identity to book this bike.
                  </p>
                </div>
                <Button
                  className="w-full"
                  onClick={() => login()}
                  data-ocid="login-btn-detail"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign in with Internet Identity
                </Button>
              </div>
            ) : (
              <>
                <Button
                  size="lg"
                  className="w-full text-base font-bold py-6"
                  disabled={isOutOfStock}
                  onClick={handleBookNow}
                  data-ocid="book-now-btn"
                >
                  {isOutOfStock ? (
                    <>
                      <XCircle className="w-5 h-5 mr-2" />
                      No Bikes Available
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5 mr-2" />
                      Book Now · ₹{totalPrice.toLocaleString()}
                    </>
                  )}
                </Button>
                {!isOutOfStock && (
                  <p className="text-center text-xs text-muted-foreground">
                    🛡 Free cancellation · Bike delivered to your address
                  </p>
                )}
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
