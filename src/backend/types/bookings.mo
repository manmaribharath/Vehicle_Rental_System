import Common "common";

module {
  public type BookingId = Common.BookingId;
  public type BikeModelId = Common.BikeModelId;
  public type Timestamp = Common.Timestamp;

  public type RentalDuration = {
    #hours12;
    #hours24;
    #multiDay : { days : Nat };
  };

  public type DeliveryAddress = {
    street : Text;
    city : Text;
    postalCode : Text;
    phone : Text;
  };

  public type BookingStatus = {
    #pending;
    #active;
    #completed;
  };

  public type PaymentStatus = {
    #mockPaid;
    #unpaid;
  };

  public type Booking = {
    id : BookingId;
    userPrincipal : Principal;
    bikeModelId : BikeModelId;
    rentalDuration : RentalDuration;
    startTimestamp : Timestamp;
    deliveryAddress : DeliveryAddress;
    paymentStatus : PaymentStatus;
    var bookingStatus : BookingStatus;
  };

  // Shared (API-safe) version without mutable fields
  public type BookingPublic = {
    id : BookingId;
    userPrincipal : Principal;
    bikeModelId : BikeModelId;
    rentalDuration : RentalDuration;
    startTimestamp : Timestamp;
    deliveryAddress : DeliveryAddress;
    paymentStatus : PaymentStatus;
    bookingStatus : BookingStatus;
  };

  public type CreateBookingRequest = {
    bikeModelId : BikeModelId;
    rentalDuration : RentalDuration;
    deliveryAddress : DeliveryAddress;
  };
};
