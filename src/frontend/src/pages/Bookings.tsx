import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "@tanstack/react-router";
import {
  Bike,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDashed,
  Clock,
  CreditCard,
  Hash,
  MapPin,
  Package,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { useBookings } from "../hooks/useBookings";
import type { Booking, BookingStatus } from "../types";

/* ─── config ─────────────────────────────────────────────────── */

const STATUS_CFG: Record<
  BookingStatus,
  { label: string; cls: string; icon: React.ElementType }
> = {
  pending: {
    label: "Pending",
    cls: "bg-accent/20 text-accent border border-accent/30",
    icon: CircleDashed,
  },
  confirmed: {
    label: "Confirmed",
    cls: "bg-accent/20 text-accent border border-accent/30",
    icon: CircleDashed,
  },
  active: {
    label: "Active",
    cls: "bg-primary/20 text-primary border border-primary/30",
    icon: CheckCircle2,
  },
  completed: {
    label: "Completed",
    cls: "bg-muted text-muted-foreground border border-border",
    icon: Package,
  },
  cancelled: {
    label: "Cancelled",
    cls: "bg-destructive/10 text-destructive border border-destructive/20",
    icon: XCircle,
  },
};

const DURATION_LABELS: Record<string, string> = {
  "12h": "12 Hours",
  "24h": "24 Hours",
  multiday: "Multi-day",
};

type FilterKey = "all" | BookingStatus;

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

/* ─── utils ──────────────────────────────────────────────────── */

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fmtCurrency(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

/* ─── DetailRow ──────────────────────────────────────────────── */

function DetailRow({
  icon: Icon,
  label,
  value,
  mono = false,
  highlight = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex gap-3 items-start text-sm">
      <Icon className="w-4 h-4 text-accent shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <span className="text-muted-foreground text-xs block mb-0.5">
          {label}
        </span>
        <span
          className={[
            "break-words",
            mono
              ? "font-mono text-xs text-muted-foreground"
              : "text-foreground",
            highlight ? "text-primary font-semibold" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {value}
        </span>
      </div>
    </div>
  );
}

/* ─── BookingCard ─────────────────────────────────────────────── */

function BookingCard({
  booking,
  index,
  onReturn,
  onCancel,
}: {
  booking: Booking;
  index: number;
  onReturn: (id: string) => void;
  onCancel: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS_CFG[booking.status];
  const StatusIcon = cfg.icon;

  const canReturn =
    booking.status === "confirmed" || booking.status === "active";
  const canCancel =
    booking.status === "confirmed" || booking.status === "pending";

  const addrSummary = `${booking.deliveryAddress.street}, ${booking.deliveryAddress.city}`;
  const addrFull = [
    booking.deliveryAddress.street,
    booking.deliveryAddress.landmark,
    booking.deliveryAddress.city,
    booking.deliveryAddress.state,
    booking.deliveryAddress.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06, ease: "easeOut" }}
      className="card-elevated overflow-hidden"
      data-ocid="booking-card"
    >
      {/* ── header row ── */}
      <div className="flex items-start gap-3 p-4">
        {/* thumbnail */}
        <div className="shrink-0 w-[60px] h-[60px] rounded-md overflow-hidden bg-secondary border border-border">
          {booking.bikeImage ? (
            <img
              src={booking.bikeImage}
              alt={booking.bikeName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Bike className="w-6 h-6 text-muted-foreground" />
            </div>
          )}
        </div>

        {/* info */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <h3 className="font-display font-semibold text-foreground text-sm leading-tight">
              {booking.bikeName}
            </h3>
            <Badge
              className={`${cfg.cls} flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-sm font-semibold`}
            >
              <StatusIcon className="w-3 h-3" />
              {cfg.label}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              {DURATION_LABELS[booking.duration] ?? booking.duration}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="w-3.5 h-3.5 shrink-0" />
              {fmtDate(booking.createdAt)}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-accent" />
            <span className="truncate">{addrSummary}</span>
          </div>
        </div>
      </div>

      {/* ── price + expand ── */}
      <div className="px-4 pb-3 flex items-center justify-between">
        <span className="font-display font-bold text-primary text-base">
          {fmtCurrency(booking.totalAmount)}
        </span>
        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-smooth"
          aria-expanded={expanded}
          aria-label="Toggle booking details"
          data-ocid="booking-expand-toggle"
        >
          {expanded ? "Hide details" : "View details"}
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* ── action buttons ── */}
      {(canReturn || canCancel) && (
        <div className="px-4 pb-4 flex gap-2">
          {canReturn && (
            <button
              type="button"
              onClick={() => onReturn(booking.id)}
              className="flex-1 flex items-center justify-center gap-1.5 btn-secondary py-1.5 text-xs"
              data-ocid={`return-bike-${booking.id}`}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Return Bike
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => onCancel(booking.id)}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm border border-destructive/40 text-destructive text-xs hover:bg-destructive/10 transition-smooth"
              data-ocid={`cancel-booking-${booking.id}`}
            >
              <X className="h-3.5 w-3.5" /> Cancel
            </button>
          )}
        </div>
      )}

      {/* ── expandable details ── */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <Separator className="bg-border" />
            <div
              className="px-4 py-4 space-y-3 bg-secondary/30"
              data-ocid="booking-details-panel"
            >
              <DetailRow
                icon={Hash}
                label="Booking ID"
                value={booking.id}
                mono
              />
              <DetailRow
                icon={MapPin}
                label="Full Delivery Address"
                value={addrFull}
              />
              <DetailRow
                icon={CalendarDays}
                label="Rental Period"
                value={`${fmtDate(booking.startDate)} → ${fmtDate(booking.endDate)}`}
              />
              <DetailRow
                icon={CreditCard}
                label="Payment Status"
                value="Paid (Mock)"
                highlight
              />
              <DetailRow
                icon={CreditCard}
                label="Payment Method"
                value={
                  booking.paymentMethod === "credit_card"
                    ? "Credit / Debit Card"
                    : "UPI"
                }
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── Bookings page ───────────────────────────────────────────── */

export function Bookings() {
  const navigate = useNavigate();
  const { principalId, isLoading } = useAuth();
  const { userBookings, returnBike, cancelBooking } = useBookings(principalId);
  const [filter, setFilter] = useState<FilterKey>("all");

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // count per status for tab badges
  const counts = userBookings.reduce<Partial<Record<BookingStatus, number>>>(
    (acc, b) => {
      acc[b.status] = (acc[b.status] ?? 0) + 1;
      return acc;
    },
    {},
  );

  const filtered =
    filter === "all"
      ? userBookings
      : userBookings.filter((b) => b.status === filter);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <div className="min-h-screen bg-background">
      {/* page header */}
      <div className="bg-card border-b border-border px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-display font-bold text-2xl text-foreground">
            My Bookings
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {userBookings.length === 0
              ? "Your rental history will appear here"
              : `${userBookings.length} booking${userBookings.length !== 1 ? "s" : ""} total`}
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {/* filter tabs — only shown when there are bookings */}
        {userBookings.length > 0 && (
          <div
            className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4"
            style={{ scrollbarWidth: "none" }}
            data-ocid="booking-filter-tabs"
          >
            {FILTER_TABS.map((tab) => {
              const cnt =
                tab.key === "all"
                  ? userBookings.length
                  : (counts[tab.key as BookingStatus] ?? 0);
              if (tab.key !== "all" && cnt === 0) return null;

              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold whitespace-nowrap transition-smooth border ${
                    active
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary text-muted-foreground border-border hover:text-foreground"
                  }`}
                  data-ocid={`filter-tab-${tab.key}`}
                >
                  {tab.label}
                  <span
                    className={`inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[10px] ${
                      active
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {cnt}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* list / empty state */}
        {sorted.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={Bike}
              title="No bookings yet. Browse bikes to get started"
              description="We deliver right to your doorstep. Choose a duration, enter your address, and you're set."
              action={{
                label: "Browse Bikes",
                onClick: () => void navigate({ to: "/" }),
              }}
            />
          </div>
        ) : (
          <div className="space-y-3" data-ocid="bookings-list">
            {sorted.map((booking, i) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                index={i}
                onReturn={returnBike}
                onCancel={cancelBooking}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
