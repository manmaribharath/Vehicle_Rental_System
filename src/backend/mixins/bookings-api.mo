import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import BookingTypes "../types/bookings";
import BookingLib "../lib/bookings";
import BikeLib "../lib/bikes";

mixin (
  accessControlState : AccessControl.AccessControlState,
  bookings : List.List<BookingLib.Booking>,
  bikes : List.List<BikeLib.BikeModel>,
  nextBookingId : { var val : Nat },
) {
  /// Create a new booking for the caller (authenticated users only)
  public shared ({ caller }) func createBooking(req : BookingTypes.CreateBookingRequest) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to book a bike");
    };
    // Decrement stock — fails if no bikes available
    let stocked = BikeLib.decrementStock(bikes, req.bikeModelId);
    if (not stocked) {
      Runtime.trap("No bikes available for the selected model");
    };
    let id = nextBookingId.val;
    nextBookingId.val += 1;
    let timestamp = Time.now();
    bookings.add(BookingLib.new(id, caller, req, timestamp));
    id;
  };

  /// Get all bookings for the caller (authenticated users only)
  public query ({ caller }) func getMyBookings() : async [BookingTypes.BookingPublic] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to view bookings");
    };
    BookingLib.listByUser(bookings, caller);
  };

  /// Get all bookings (admin only)
  public query ({ caller }) func getAllBookings() : async [BookingTypes.BookingPublic] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all bookings");
    };
    BookingLib.listAll(bookings);
  };

  /// Mark a booking as completed and return the bike to available stock (admin only)
  public shared ({ caller }) func completeBookingAndReturnBike(bookingId : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can return bikes");
    };
    // Get booking to find the bike model id
    switch (BookingLib.getById(bookings, bookingId)) {
      case (?booking) {
        if (booking.bookingStatus == #completed) {
          Runtime.trap("Booking is already completed");
        };
        let marked = BookingLib.markCompleted(bookings, bookingId);
        if (not marked) {
          Runtime.trap("Failed to mark booking as completed");
        };
        // Return bike to stock
        ignore BikeLib.incrementStock(bikes, booking.bikeModelId);
      };
      case null {
        Runtime.trap("Booking not found");
      };
    };
  };
};
