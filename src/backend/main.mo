import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import BikeLib "lib/bikes";
import BookingLib "lib/bookings";
import BikesMixin "mixins/bikes-api";
import BookingsMixin "mixins/bookings-api";

actor {
  // Authorization state (first authenticated user becomes admin)
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Object storage infrastructure
  include MixinObjectStorage();

  // Domain state
  let bikes = List.empty<BikeLib.BikeModel>();
  let bookings = List.empty<BookingLib.Booking>();
  let nextBikeId = { var val : Nat = 0 };
  let nextBookingId = { var val : Nat = 0 };

  // Include domain API mixins
  include BikesMixin(accessControlState, bikes, nextBikeId);
  include BookingsMixin(accessControlState, bookings, bikes, nextBookingId);

  /// Admin login — validates fixed credentials, returns true on success.
  /// Does NOT grant Internet Identity admin role; used by the frontend
  /// to gate the admin UI behind a password check.
  public func adminLogin(username : Text, password : Text) : async Bool {
    username == "admin" and password == "admin123";
  };
};
