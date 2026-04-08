import { useCallback, useState } from "react";
import type { Booking, CheckoutFormData } from "../types";
import { useBikes } from "./useBikes";

const STORAGE_KEY = "bikeride_bookings";

function loadBookings(): Booking[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored) as Booking[];
  } catch {
    // ignore
  }
  return [];
}

function saveBookings(bookings: Booking[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // ignore
  }
}

let globalBookings = loadBookings();
const listeners: Set<() => void> = new Set();

function notifyListeners() {
  for (const fn of listeners) fn();
}

export function useBookings(principalId?: string | null) {
  const [, forceUpdate] = useState(0);
  const { decrementStock, incrementStock, getBike } = useBikes();

  const rerender = useCallback(() => forceUpdate((n) => n + 1), []);

  useState(() => {
    listeners.add(rerender);
    return () => listeners.delete(rerender);
  });

  const allBookings = globalBookings;
  const userBookings = principalId
    ? allBookings.filter((b) => b.userId === principalId)
    : [];

  const createBooking = useCallback(
    (bikeId: string, formData: CheckoutFormData, userId: string): Booking => {
      const bike = getBike(bikeId);
      if (!bike) throw new Error("Bike not found");

      const endDate = new Date(formData.startDate);
      if (formData.duration === "12h") {
        endDate.setHours(endDate.getHours() + 12);
      } else if (formData.duration === "24h") {
        endDate.setDate(endDate.getDate() + 1);
      } else {
        endDate.setDate(endDate.getDate() + formData.days);
      }

      let totalAmount = 0;
      if (formData.duration === "12h") totalAmount = bike.dailyRate * 0.6;
      else if (formData.duration === "24h") totalAmount = bike.dailyRate;
      else totalAmount = bike.dailyRate * formData.days * 0.9;

      const booking: Booking = {
        id: `BKG-${Date.now()}`,
        bikeId,
        bikeName: bike.name,
        bikeImage: bike.image,
        userId,
        duration: formData.duration,
        days: formData.days,
        startDate: formData.startDate,
        endDate: endDate.toISOString(),
        totalAmount: Math.round(totalAmount),
        status: "confirmed",
        deliveryAddress: formData.deliveryAddress,
        paymentMethod: formData.paymentMethod,
        createdAt: new Date().toISOString(),
      };

      globalBookings = [...globalBookings, booking];
      saveBookings(globalBookings);
      decrementStock(bikeId);
      notifyListeners();
      return booking;
    },
    [getBike, decrementStock],
  );

  const returnBike = useCallback(
    (bookingId: string) => {
      const booking = globalBookings.find((b) => b.id === bookingId);
      if (!booking) return;
      globalBookings = globalBookings.map((b) =>
        b.id === bookingId ? { ...b, status: "completed" as const } : b,
      );
      saveBookings(globalBookings);
      incrementStock(booking.bikeId);
      notifyListeners();
    },
    [incrementStock],
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      const booking = globalBookings.find((b) => b.id === bookingId);
      if (!booking) return;
      globalBookings = globalBookings.map((b) =>
        b.id === bookingId ? { ...b, status: "cancelled" as const } : b,
      );
      saveBookings(globalBookings);
      incrementStock(booking.bikeId);
      notifyListeners();
    },
    [incrementStock],
  );

  return {
    allBookings,
    userBookings,
    createBooking,
    returnBike,
    cancelBooking,
  };
}
