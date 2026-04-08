import { useNavigate } from "@tanstack/react-router";
import {
  Bike,
  Filter,
  LogIn,
  Search,
  Shield,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { BikeCard } from "../components/BikeCard";
import { useAuth } from "../hooks/useAuth";
import { useBikes } from "../hooks/useBikes";

const CATEGORIES = [
  "All",
  "Electric",
  "Commuter",
  "Cruiser",
  "Sport",
  "Scooter",
];

const FEATURES = [
  {
    icon: Truck,
    title: "Free Delivery",
    desc: "Bikes delivered to your doorstep",
  },
  {
    icon: Shield,
    title: "Fully Insured",
    desc: "Comprehensive coverage included",
  },
  { icon: Zap, title: "Instant Booking", desc: "Confirm and ride in minutes" },
];

export function Home() {
  const { bikes } = useBikes();
  const { isAuthenticated, login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const filtered = bikes.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      activeCategory === "All" || b.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const showAuthBanner = !isLoading && !isAuthenticated && !bannerDismissed;
  const hasNoBikes = bikes.length === 0;

  return (
    <div className="min-h-screen">
      {/* Auth Banner */}
      {showAuthBanner && (
        <div
          className="bg-primary/10 border-b border-primary/30 px-4 py-2.5"
          data-ocid="auth-banner"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <LogIn className="h-4 w-4 text-primary shrink-0" />
              <p className="text-sm text-foreground truncate">
                <span className="font-semibold text-primary">
                  Login to book
                </span>{" "}
                — Create an account to reserve any bike and get it delivered to
                your door.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={login}
                className="btn-primary text-xs px-3 py-1.5"
                data-ocid="banner-login-btn"
              >
                Sign in
              </button>
              <button
                type="button"
                aria-label="Dismiss banner"
                onClick={() => setBannerDismissed(true)}
                className="text-muted-foreground hover:text-foreground transition-smooth"
                data-ocid="banner-dismiss-btn"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="relative bg-card border-b border-border overflow-hidden">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-accent rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-10 md:py-16 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1 space-y-4 animate-slide-up">
            <div className="badge-green inline-flex gap-1.5 text-xs">
              <Zap className="h-3 w-3" /> Now available in 20+ cities
            </div>
            <h1 className="font-display font-bold text-3xl md:text-5xl text-foreground leading-tight">
              Find Your Ride,{" "}
              <span className="text-primary">Delivered to Your Door.</span>
            </h1>
            <p className="text-muted-foreground text-sm md:text-base max-w-lg">
              Premium bikes dropped off at your location. Pick your model,
              choose your duration, and we'll handle delivery.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("bike-listing")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="btn-primary px-6 py-2.5 text-sm"
                data-ocid="hero-browse-cta"
              >
                Browse Bikes
              </button>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => navigate({ to: "/bookings" })}
                  className="btn-secondary px-6 py-2.5 text-sm"
                  data-ocid="hero-bookings-cta"
                >
                  My Bookings
                </button>
              ) : (
                <button
                  type="button"
                  onClick={login}
                  className="btn-secondary px-6 py-2.5 text-sm"
                  data-ocid="hero-login-cta"
                >
                  Sign In to Book
                </button>
              )}
            </div>
          </div>
          <div className="w-full md:w-1/2 max-w-sm md:max-w-none animate-fade-in">
            <img
              src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=80"
              alt="Bike rental fleet ready for you"
              className="w-full rounded-lg border border-border shadow-elevated object-cover aspect-[16/10]"
            />
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="bg-muted/30 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-5 grid grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-sm bg-primary/10 flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-foreground">{title}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <p className="sm:hidden text-xs font-semibold text-foreground">
                {title}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bike listing */}
      <section
        id="bike-listing"
        className="max-w-7xl mx-auto px-4 py-8 space-y-6"
      >
        {/* Empty state — no bikes in inventory yet */}
        {hasNoBikes ? (
          <div
            className="text-center py-20 space-y-4"
            data-ocid="home-empty-state"
          >
            <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-primary/5 border border-primary/20 mx-auto">
              <Bike className="h-10 w-10 text-primary/50" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display font-bold text-xl text-foreground">
                No bikes available yet
              </h2>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                Our fleet is being prepared. Check back soon — bikes will appear
                here once they're added to the inventory.
              </p>
            </div>
            <p className="text-xs text-muted-foreground/60">
              Are you the admin?{" "}
              <a
                href="/admin-login"
                className="text-primary hover:underline"
                data-ocid="home-admin-link"
              >
                Sign in here
              </a>{" "}
              to add bikes.
            </p>
          </div>
        ) : (
          <>
            {/* Filters */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search bikes by name or category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field pl-9 text-sm"
                  data-ocid="bike-search"
                />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
                {CATEGORIES.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`shrink-0 px-3 py-1.5 rounded-sm text-xs font-medium transition-smooth ${
                      activeCategory === cat
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-muted"
                    }`}
                    data-ocid={`filter-${cat.toLowerCase()}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Results header */}
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-foreground">
                {activeCategory === "All" ? "All Bikes" : activeCategory}{" "}
                <span className="text-muted-foreground font-normal text-sm">
                  ({filtered.length})
                </span>
              </h2>
              {!isAuthenticated && !isLoading && (
                <button
                  type="button"
                  onClick={login}
                  className="flex items-center gap-1.5 text-xs text-primary hover:underline transition-smooth"
                  data-ocid="listing-login-link"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign in to book
                </button>
              )}
            </div>

            {/* Grid */}
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((bike) => (
                  <BikeCard key={bike.id} bike={bike} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 space-y-2">
                <p className="text-muted-foreground">
                  No bikes found matching your search.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All");
                  }}
                  className="btn-secondary text-sm"
                  data-ocid="clear-filters-btn"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {/* Unauthenticated CTA at bottom of listing */}
            {!isLoading && !isAuthenticated && filtered.length > 0 && (
              <div
                className="mt-6 rounded-lg border border-primary/30 bg-primary/5 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3"
                data-ocid="listing-auth-cta"
              >
                <div className="text-center sm:text-left">
                  <p className="font-semibold text-foreground text-sm">
                    Ready to ride?
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Sign in to book a bike and schedule delivery.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={login}
                  className="btn-primary px-5 py-2 text-sm shrink-0 flex items-center gap-2"
                  data-ocid="listing-login-btn"
                >
                  <LogIn className="h-4 w-4" />
                  Sign In &amp; Book
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
