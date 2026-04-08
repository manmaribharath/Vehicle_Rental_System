import List "mo:core/List";
import Principal "mo:core/Principal";
import Types "../types/bookings";

module {
  public type Booking = Types.Booking;
  public type BookingPublic = Types.BookingPublic;
  public type CreateBookingRequest = Types.CreateBookingRequest;

  public func toPublic(self : Booking) : BookingPublic {
    {
      id = self.id;
      userPrincipal = self.userPrincipal;
      bikeModelId = self.bikeModelId;
      rentalDuration = self.rentalDuration;
      startTimestamp = self.startTimestamp;
      deliveryAddress = self.deliveryAddress;
      paymentStatus = self.paymentStatus;
      bookingStatus = self.bookingStatus;
    };
  };

  public func new(id : Nat, caller : Principal, req : CreateBookingRequest, timestamp : Int) : Booking {
    {
      id;
      userPrincipal = caller;
      bikeModelId = req.bikeModelId;
      rentalDuration = req.rentalDuration;
      startTimestamp = timestamp;
      deliveryAddress = req.deliveryAddress;
      paymentStatus = #mockPaid;
      var bookingStatus = #active;
    };
  };

  public func listByUser(bookings : List.List<Booking>, user : Principal) : [BookingPublic] {
    bookings
      .filter(func(b : Booking) : Bool { Principal.equal(b.userPrincipal, user) })
      .map<Booking, BookingPublic>(func(b) { toPublic(b) })
      .toArray();
  };

  public func listAll(bookings : List.List<Booking>) : [BookingPublic] {
    bookings.map<Booking, BookingPublic>(func(b) { toPublic(b) }).toArray();
  };

  public func markCompleted(bookings : List.List<Booking>, id : Nat) : Bool {
    let found = bookings.findIndex(func(b : Booking) : Bool { b.id == id });
    switch (found) {
      case (?i) {
        let b = bookings.at(i);
        b.bookingStatus := #completed;
        true;
      };
      case null false;
    };
  };

  public func getById(bookings : List.List<Booking>, id : Nat) : ?Booking {
    let found = bookings.findIndex(func(b : Booking) : Bool { b.id == id });
    switch (found) {
      case (?i) ?bookings.at(i);
      case null null;
    };
  };
};
