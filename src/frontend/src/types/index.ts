export type RentalDuration = "12h" | "24h" | "multiday";
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "active"
  | "completed"
  | "cancelled";
export type PaymentMethod = "credit_card" | "upi";

export interface BikeModel {
  id: string;
  name: string;
  image: string;
  dailyRate: number;
  totalStock: number;
  availableStock: number;
  category: string;
  description: string;
  features: string[];
}

export interface DeliveryAddress {
  street: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
}

export interface Booking {
  id: string;
  bikeId: string;
  bikeName: string;
  bikeImage: string;
  userId: string;
  duration: RentalDuration;
  days: number;
  startDate: string;
  endDate: string;
  totalAmount: number;
  status: BookingStatus;
  deliveryAddress: DeliveryAddress;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

export interface CheckoutFormData {
  duration: RentalDuration;
  startDate: string;
  days: number;
  deliveryAddress: DeliveryAddress;
  paymentMethod: PaymentMethod;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  upiId?: string;
}

export interface AdminStats {
  totalBikes: number;
  availableBikes: number;
  activeBookings: number;
  totalRevenue: number;
}
