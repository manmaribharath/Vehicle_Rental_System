import type { backendInterface, BikeModelPublic, BookingPublic, UserRole } from "../backend";
import { BookingStatus, PaymentStatus } from "../backend";
import { ExternalBlob } from "../backend";

const placeholderBlob = ExternalBlob.fromURL(
  "https://placehold.co/400x250/1a1a1a/39ff14?text=Bike"
);

const sampleBikes: BikeModelPublic[] = [
  {
    id: BigInt(0),
    name: "Honda CB Shine 125cc",
    description: "",
    dailyRate: BigInt(800),
    totalStock: BigInt(6),
    availableStock: BigInt(5),
    image: placeholderBlob,
  },
  {
    id: BigInt(1),
    name: "Royal Enfield Bullet 350",
    description: "",
    dailyRate: BigInt(1500),
    totalStock: BigInt(4),
    availableStock: BigInt(3),
    image: placeholderBlob,
  },
  {
    id: BigInt(2),
    name: "Yamaha MT-15",
    description: "",
    dailyRate: BigInt(1200),
    totalStock: BigInt(5),
    availableStock: BigInt(4),
    image: placeholderBlob,
  },
  {
    id: BigInt(3),
    name: "KTM Duke 200",
    description: "",
    dailyRate: BigInt(1800),
    totalStock: BigInt(3),
    availableStock: BigInt(2),
    image: placeholderBlob,
  },
];

const sampleBookings: BookingPublic[] = [
  {
    id: BigInt(1),
    bikeModelId: BigInt(0),
    userPrincipal: { toText: () => "mock-principal-1" } as any,
    rentalDuration: { __kind__: "hours24", hours24: null },
    deliveryAddress: {
      street: "12 MG Road",
      city: "Bangalore",
      postalCode: "560001",
      phone: "9876543210",
    },
    paymentStatus: PaymentStatus.mockPaid,
    bookingStatus: BookingStatus.active,
    startTimestamp: BigInt(Date.now()),
  },
];

export const mockBackend: backendInterface = {
  // Object storage stubs (required by interface, unused in frontend)
  _immutableObjectStorageBlobsAreLive: async (hashes) => hashes.map(() => true),
  _immutableObjectStorageBlobsToDelete: async () => [],
  _immutableObjectStorageConfirmBlobDeletion: async (_blobs) => undefined,
  _immutableObjectStorageCreateCertificate: async (_hash) => ({ method: "mock", blob_hash: _hash }),
  _immutableObjectStorageRefillCashier: async (_info) => ({ success: true, topped_up_amount: BigInt(0) }),
  _immutableObjectStorageUpdateGatewayPrincipals: async () => undefined,
  _initializeAccessControl: async () => undefined,
  // App methods
  assignCallerUserRole: async (_user, _role) => undefined,
  completeBookingAndReturnBike: async (_bookingId) => undefined,
  createBikeModel: async (_req) => BigInt(sampleBikes.length),
  createBooking: async (_req) => BigInt(99),
  deleteBikeModel: async (_id) => undefined,
  getAllBookings: async () => sampleBookings,
  getBikeModel: async (id) => sampleBikes.find((b) => b.id === id) ?? null,
  getCallerUserRole: async () => "user" as unknown as UserRole,
  getMyBookings: async () => sampleBookings,
  isCallerAdmin: async () => false,
  listBikeModels: async () => sampleBikes,
  adminLogin: async (_u: string, _p: string) => true,
  updateBikeModel: async (_id: bigint, _req) => undefined,
};
