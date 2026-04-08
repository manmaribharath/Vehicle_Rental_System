import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type BookingId = bigint;
export interface BikeModelPublic {
    id: BikeModelId;
    dailyRate: bigint;
    name: string;
    description: string;
    totalStock: bigint;
    availableStock: bigint;
    image: ExternalBlob;
}
export type Timestamp = bigint;
export interface CreateBookingRequest {
    deliveryAddress: DeliveryAddress;
    rentalDuration: RentalDuration;
    bikeModelId: BikeModelId;
}
export type BikeModelId = bigint;
export interface BookingPublic {
    id: BookingId;
    deliveryAddress: DeliveryAddress;
    paymentStatus: PaymentStatus;
    bookingStatus: BookingStatus;
    userPrincipal: Principal;
    rentalDuration: RentalDuration;
    bikeModelId: BikeModelId;
    startTimestamp: Timestamp;
}
export type RentalDuration = {
    __kind__: "multiDay";
    multiDay: {
        days: bigint;
    };
} | {
    __kind__: "hours12";
    hours12: null;
} | {
    __kind__: "hours24";
    hours24: null;
};
export interface DeliveryAddress {
    street: string;
    city: string;
    postalCode: string;
    phone: string;
}
export interface UpdateBikeModelRequest {
    dailyRate: bigint;
    name: string;
    description: string;
    totalStock: bigint;
    image: ExternalBlob;
}
export interface CreateBikeModelRequest {
    dailyRate: bigint;
    name: string;
    description: string;
    totalStock: bigint;
    image: ExternalBlob;
}
export enum BookingStatus {
    active = "active",
    pending = "pending",
    completed = "completed"
}
export enum PaymentStatus {
    unpaid = "unpaid",
    mockPaid = "mockPaid"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    /**
     * / Admin login — validates fixed credentials, returns true on success.
     * / Does NOT grant Internet Identity admin role; used by the frontend
     * / to gate the admin UI behind a password check.
     */
    adminLogin(username: string, password: string): Promise<boolean>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    completeBookingAndReturnBike(bookingId: bigint): Promise<void>;
    createBikeModel(req: CreateBikeModelRequest): Promise<bigint>;
    createBooking(req: CreateBookingRequest): Promise<bigint>;
    deleteBikeModel(id: bigint): Promise<void>;
    getAllBookings(): Promise<Array<BookingPublic>>;
    getBikeModel(id: bigint): Promise<BikeModelPublic | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyBookings(): Promise<Array<BookingPublic>>;
    isCallerAdmin(): Promise<boolean>;
    listBikeModels(): Promise<Array<BikeModelPublic>>;
    updateBikeModel(id: bigint, req: UpdateBikeModelRequest): Promise<void>;
}
