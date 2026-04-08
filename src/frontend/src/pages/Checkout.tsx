import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useRouter, useSearch } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  Bike,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  IndianRupee,
  MapPin,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useBikes } from "../hooks/useBikes";
import { useBookings } from "../hooks/useBookings";
import type { Booking, RentalDuration } from "../types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface DeliveryFields {
  fullName: string;
  street: string;
  city: string;
  postalCode: string;
  phone: string;
}

interface CardFields {
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  cardName: string;
}

type PaymentTab = "card" | "upi";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getDurationLabel(d: RentalDuration, days: number): string {
  if (d === "12h") return "12 Hours";
  if (d === "24h") return "24 Hours";
  return `Multi-day (${days} day${days > 1 ? "s" : ""})`;
}

function calcPrice(
  dailyRate: number,
  duration: RentalDuration,
  days: number,
): number {
  if (duration === "12h") return Math.round(dailyRate * 0.6);
  if (duration === "24h") return Math.round(dailyRate);
  return Math.round(dailyRate * days * 0.9);
}

function genRef(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

function formatCardDisplay(raw: string): string {
  return raw
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

function validateExpiry(expiry: string): boolean {
  const parts = expiry.split("/");
  if (parts.length !== 2) return false;
  const [mm, yy] = parts;
  if (!mm || !yy || mm.length !== 2 || yy.length !== 2) return false;
  const month = Number.parseInt(mm, 10);
  if (month < 1 || month > 12) return false;
  const year = 2000 + Number.parseInt(yy, 10);
  const now = new Date();
  const exp = new Date(year, month - 1, 1);
  return exp >= new Date(now.getFullYear(), now.getMonth(), 1);
}

// ─── Confirmation Screen ──────────────────────────────────────────────────────

function ConfirmationScreen({
  booking,
  bookingRef,
  delivery,
}: {
  booking: Booking;
  bookingRef: string;
  delivery: DeliveryFields;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(bookingRef).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-12 text-center"
      data-ocid="confirmation-screen"
    >
      {/* Success badge */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/15 ring-4 ring-primary/30"
      >
        <CheckCircle2 className="h-10 w-10 text-primary" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-2"
      >
        <Badge
          variant="outline"
          className="mb-2 border-primary/40 bg-primary/10 text-primary font-semibold"
        >
          Payment Successful
        </Badge>
        <h1 className="font-display text-3xl font-bold text-foreground">
          Your bike is on its way!
        </h1>
        <p className="text-muted-foreground">
          Your bike will be delivered to your address within{" "}
          <span className="font-semibold text-foreground">2 hours</span>.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-8 w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-5 text-left"
      >
        {/* Booking ID row */}
        <div className="flex items-center justify-between rounded-lg bg-primary/10 px-4 py-3">
          <div>
            <p className="text-xs text-muted-foreground">Booking Reference</p>
            <p className="font-mono text-lg font-bold tracking-widest text-primary">
              {bookingRef}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
            aria-label="Copy booking reference"
          >
            <Copy className="h-3.5 w-3.5" />
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>

        <Separator />

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="space-y-1">
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Bike className="h-3 w-3" /> Bike Model
            </p>
            <p className="font-semibold text-foreground">{booking.bikeName}</p>
          </div>
          <div className="space-y-1">
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" /> Duration
            </p>
            <p className="font-semibold text-foreground">
              {getDurationLabel(booking.duration, booking.days)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <IndianRupee className="h-3 w-3" /> Total Paid
            </p>
            <p className="font-bold text-primary">₹{booking.totalAmount}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Payment</p>
            <p className="font-semibold capitalize text-foreground">
              {booking.paymentMethod === "credit_card" ? "Card" : "UPI"}
            </p>
          </div>
        </div>

        <Separator />

        {/* Delivery address */}
        <div className="space-y-1">
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" /> Delivery Address
          </p>
          <p className="font-semibold text-foreground">{delivery.fullName}</p>
          <p className="text-sm text-muted-foreground">
            {delivery.street}, {delivery.city} – {delivery.postalCode}
          </p>
          <p className="text-sm text-muted-foreground">📞 {delivery.phone}</p>
        </div>

        {/* Delivery note */}
        <div className="flex items-start gap-2 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="text-xs text-foreground/80">
            Our delivery agent will call you before arriving. Please keep your
            phone reachable.
          </p>
        </div>
      </motion.div>

      {/* CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row"
      >
        <Button
          data-ocid="confirmation-view-bookings"
          className="flex-1 gap-2"
          onClick={() => router.navigate({ to: "/bookings" })}
        >
          View My Bookings <ArrowRight className="h-4 w-4" />
        </Button>
        <Button
          data-ocid="confirmation-book-another"
          variant="outline"
          className="flex-1"
          onClick={() => router.navigate({ to: "/" })}
        >
          Book Another Bike
        </Button>
      </motion.div>
    </motion.div>
  );
}

// ─── Checkout Page ─────────────────────────────────────────────────────────────

export function Checkout() {
  const search = useSearch({ strict: false }) as {
    bikeId?: string;
    duration?: RentalDuration;
    days?: string;
  };
  const router = useRouter();
  const { getBike } = useBikes();
  const { createBooking } = useBookings();
  const { principalId } = useAuth();

  const bikeId = search.bikeId ?? "";
  const duration: RentalDuration = search.duration ?? "24h";
  const days = Math.max(1, Number.parseInt(search.days ?? "1", 10) || 1);

  const bike = useMemo(() => getBike(bikeId), [bikeId, getBike]);
  const totalPrice = bike ? calcPrice(bike.dailyRate, duration, days) : 0;

  // Form state
  const [paymentTab, setPaymentTab] = useState<PaymentTab>("card");
  const [delivery, setDelivery] = useState<DeliveryFields>({
    fullName: "",
    street: "",
    city: "",
    postalCode: "",
    phone: "",
  });
  const [card, setCard] = useState<CardFields>({
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
    cardName: "",
  });
  const [upiId, setUpiId] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  // Success state
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(
    null,
  );
  const [bookingRef, setBookingRef] = useState("");
  const [confirmedDelivery, setConfirmedDelivery] =
    useState<DeliveryFields | null>(null);

  if (!bike) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <Bike className="h-12 w-12 text-muted-foreground" />
        <p className="text-lg font-semibold text-foreground">
          No bike selected
        </p>
        <p className="text-sm text-muted-foreground">
          Please choose a bike from our catalogue first.
        </p>
        <Button onClick={() => router.navigate({ to: "/" })}>
          Browse Bikes
        </Button>
      </div>
    );
  }

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    // Delivery
    if (!delivery.fullName.trim()) errs.fullName = "Full name is required";
    if (!delivery.street.trim()) errs.street = "Street address is required";
    if (!delivery.city.trim()) errs.city = "City is required";
    if (!/^\d{6}$/.test(delivery.postalCode))
      errs.postalCode = "Enter a valid 6-digit postal code";
    if (!/^[6-9]\d{9}$/.test(delivery.phone))
      errs.phone = "Enter a valid 10-digit mobile number";

    // Payment
    if (paymentTab === "card") {
      const digits = card.cardNumber.replace(/\s/g, "");
      if (digits.length !== 16)
        errs.cardNumber = "Card number must be 16 digits";
      if (!validateExpiry(card.cardExpiry))
        errs.cardExpiry = "Enter a valid future expiry (MM/YY)";
      if (!/^\d{3,4}$/.test(card.cardCvv))
        errs.cardCvv = "CVV must be 3–4 digits";
      if (!card.cardName.trim()) errs.cardName = "Cardholder name is required";
    } else {
      if (!/^[\w.+-]+@[\w.]+$/.test(upiId))
        errs.upiId = "Enter a valid UPI ID (e.g. name@upi)";
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    if (!principalId) {
      router.navigate({ to: "/profile" });
      return;
    }

    setIsProcessing(true);
    await new Promise((r) => setTimeout(r, 1600));

    const booking = createBooking(
      bikeId,
      {
        duration,
        startDate: new Date().toISOString(),
        days,
        deliveryAddress: {
          street: delivery.street,
          city: delivery.city,
          state: "",
          pincode: delivery.postalCode,
        },
        paymentMethod: paymentTab === "card" ? "credit_card" : "upi",
        cardNumber: card.cardNumber,
        cardExpiry: card.cardExpiry,
        cardCvv: card.cardCvv,
        upiId,
      },
      principalId,
    );

    setBookingRef(genRef());
    setConfirmedDelivery({ ...delivery });
    setConfirmedBooking(booking);
    setIsProcessing(false);
  };

  if (confirmedBooking && confirmedDelivery) {
    return (
      <ConfirmationScreen
        booking={confirmedBooking}
        bookingRef={bookingRef}
        delivery={confirmedDelivery}
      />
    );
  }

  const inputCls = (key: string) =>
    `bg-input border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-ring ${
      fieldErrors[key] ? "border-destructive ring-1 ring-destructive" : ""
    }`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Header */}
      <div className="mb-5">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fill in delivery and payment details to confirm your booking
        </p>
      </div>

      {/* Sandbox indicator */}
      <div
        data-ocid="sandbox-indicator"
        className="mb-6 flex items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 py-2.5"
      >
        <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
        <p className="text-sm font-medium text-foreground/90">
          🧪 Sandbox Payment — No real money charged
        </p>
      </div>

      {/* Bike summary */}
      <section className="mb-6 overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-4 p-4">
          <img
            src={bike.image}
            alt={bike.name}
            className="h-16 w-24 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-semibold text-foreground">
              {bike.name}
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <Badge variant="secondary" className="text-xs">
                <Clock className="mr-1 h-3 w-3" />
                {getDurationLabel(duration, days)}
              </Badge>
              <Badge
                variant="outline"
                className="border-primary/40 text-primary text-xs"
              >
                ₹{bike.dailyRate}/day
              </Badge>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="font-display text-xl font-bold text-primary">
              ₹{totalPrice}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
          <span>Free delivery included</span>
          <span className="text-primary font-medium">₹{totalPrice} total</span>
        </div>
      </section>

      {/* Delivery address */}
      <section className="mb-6 space-y-4 rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          <h2 className="font-semibold text-foreground">Delivery Address</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="fullName">Full Name *</Label>
            <Input
              id="fullName"
              data-ocid="checkout-fullname"
              placeholder="Arjun Sharma"
              value={delivery.fullName}
              onChange={(e) =>
                setDelivery((p) => ({ ...p, fullName: e.target.value }))
              }
              className={inputCls("fullName")}
            />
            {fieldErrors.fullName && (
              <p className="text-xs text-destructive">{fieldErrors.fullName}</p>
            )}
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="street">Street Address *</Label>
            <Input
              id="street"
              data-ocid="checkout-street"
              placeholder="12B, MG Road, Koramangala"
              value={delivery.street}
              onChange={(e) =>
                setDelivery((p) => ({ ...p, street: e.target.value }))
              }
              className={inputCls("street")}
            />
            {fieldErrors.street && (
              <p className="text-xs text-destructive">{fieldErrors.street}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              data-ocid="checkout-city"
              placeholder="Bengaluru"
              value={delivery.city}
              onChange={(e) =>
                setDelivery((p) => ({ ...p, city: e.target.value }))
              }
              className={inputCls("city")}
            />
            {fieldErrors.city && (
              <p className="text-xs text-destructive">{fieldErrors.city}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="postalCode">Postal Code *</Label>
            <Input
              id="postalCode"
              data-ocid="checkout-postal"
              placeholder="560034"
              value={delivery.postalCode}
              inputMode="numeric"
              onChange={(e) =>
                setDelivery((p) => ({
                  ...p,
                  postalCode: e.target.value.replace(/\D/g, "").slice(0, 6),
                }))
              }
              className={inputCls("postalCode")}
            />
            {fieldErrors.postalCode && (
              <p className="text-xs text-destructive">
                {fieldErrors.postalCode}
              </p>
            )}
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="phone">Phone Number *</Label>
            <Input
              id="phone"
              data-ocid="checkout-phone"
              placeholder="98765 43210"
              inputMode="numeric"
              value={delivery.phone}
              onChange={(e) =>
                setDelivery((p) => ({
                  ...p,
                  phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                }))
              }
              className={inputCls("phone")}
            />
            {fieldErrors.phone && (
              <p className="text-xs text-destructive">{fieldErrors.phone}</p>
            )}
          </div>
        </div>
      </section>

      {/* Payment */}
      <section className="mb-8 space-y-4 rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-primary" />
          <h2 className="font-semibold text-foreground">Payment Method</h2>
        </div>

        {/* Tab switcher */}
        <div
          data-ocid="payment-tabs"
          role="tablist"
          className="flex gap-1 rounded-lg bg-muted p-1"
        >
          {(["card", "upi"] as PaymentTab[]).map((tab) => (
            <button
              type="button"
              key={tab}
              role="tab"
              aria-selected={paymentTab === tab}
              onClick={() => setPaymentTab(tab)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-md py-2 text-sm font-medium transition-all ${
                paymentTab === tab
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "card" ? (
                <CreditCard className="h-4 w-4" />
              ) : (
                <Smartphone className="h-4 w-4" />
              )}
              {tab === "card" ? "Card" : "UPI"}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {paymentTab === "card" ? (
            <motion.div
              key="card"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="cardNumber">Card Number *</Label>
                <Input
                  id="cardNumber"
                  data-ocid="checkout-card-number"
                  placeholder="1234 5678 9012 3456"
                  value={card.cardNumber}
                  inputMode="numeric"
                  onChange={(e) =>
                    setCard((p) => ({
                      ...p,
                      cardNumber: formatCardDisplay(e.target.value),
                    }))
                  }
                  className={`font-mono ${inputCls("cardNumber")}`}
                />
                {fieldErrors.cardNumber && (
                  <p className="text-xs text-destructive">
                    {fieldErrors.cardNumber}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="cardExpiry">Expiry (MM/YY) *</Label>
                  <Input
                    id="cardExpiry"
                    data-ocid="checkout-card-expiry"
                    placeholder="08/27"
                    value={card.cardExpiry}
                    inputMode="numeric"
                    onChange={(e) =>
                      setCard((p) => ({
                        ...p,
                        cardExpiry: formatExpiry(e.target.value),
                      }))
                    }
                    className={`font-mono ${inputCls("cardExpiry")}`}
                  />
                  {fieldErrors.cardExpiry && (
                    <p className="text-xs text-destructive">
                      {fieldErrors.cardExpiry}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cardCvv">CVV *</Label>
                  <Input
                    id="cardCvv"
                    data-ocid="checkout-card-cvv"
                    placeholder="•••"
                    type="password"
                    maxLength={4}
                    value={card.cardCvv}
                    onChange={(e) =>
                      setCard((p) => ({
                        ...p,
                        cardCvv: e.target.value.replace(/\D/g, "").slice(0, 4),
                      }))
                    }
                    className={`font-mono ${inputCls("cardCvv")}`}
                  />
                  {fieldErrors.cardCvv && (
                    <p className="text-xs text-destructive">
                      {fieldErrors.cardCvv}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cardName">Cardholder Name *</Label>
                <Input
                  id="cardName"
                  data-ocid="checkout-card-name"
                  placeholder="ARJUN SHARMA"
                  value={card.cardName}
                  onChange={(e) =>
                    setCard((p) => ({ ...p, cardName: e.target.value }))
                  }
                  className={inputCls("cardName")}
                />
                {fieldErrors.cardName && (
                  <p className="text-xs text-destructive">
                    {fieldErrors.cardName}
                  </p>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="upi"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="space-y-3"
            >
              <div className="space-y-1.5">
                <Label htmlFor="upiId">UPI ID *</Label>
                <Input
                  id="upiId"
                  data-ocid="checkout-upi-id"
                  placeholder="yourname@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className={inputCls("upiId")}
                />
                {fieldErrors.upiId && (
                  <p className="text-xs text-destructive">
                    {fieldErrors.upiId}
                  </p>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Accepted: PhonePe, GPay, Paytm, BHIM and all UPI-enabled apps.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Submit */}
      <div className="space-y-3">
        <Button
          data-ocid="checkout-submit"
          size="lg"
          className="w-full gap-2 text-base"
          onClick={handleSubmit}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  duration: 0.7,
                  ease: "linear",
                }}
                className="inline-block h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent"
              />
              Processing payment…
            </>
          ) : (
            <>
              Pay ₹{totalPrice} <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          🔒 Encrypted sandbox session. No real charges will be made.
        </p>
      </div>
    </div>
  );
}
