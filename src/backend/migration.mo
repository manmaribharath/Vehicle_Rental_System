import Storage "mo:caffeineai-object-storage/Storage";
import List "mo:core/List";
import Types "./types/bikes";
import BookingTypes "./types/bookings";

module {
  // Old BikeModel — no description field
  type OldBikeModelId = Nat;
  type OldBikeModel = {
    id : OldBikeModelId;
    name : Text;
    image : Storage.ExternalBlob;
    dailyRate : Nat;
    totalStock : Nat;
    var availableStock : Nat;
  };

  type NewBikeModel = Types.BikeModel;
  type Booking = BookingTypes.Booking;

  type OldActor = {
    bikes : List.List<OldBikeModel>;
    bookings : List.List<Booking>;
    nextBikeId : { var val : Nat };
    nextBookingId : { var val : Nat };
  };

  type NewActor = {
    bikes : List.List<NewBikeModel>;
    bookings : List.List<Booking>;
    nextBikeId : { var val : Nat };
    nextBookingId : { var val : Nat };
  };

  public func run(old : OldActor) : NewActor {
    let newBikes = List.empty<NewBikeModel>();
    for (b in old.bikes.values()) {
      newBikes.add({
        id = b.id;
        name = b.name;
        description = "";
        image = b.image;
        dailyRate = b.dailyRate;
        totalStock = b.totalStock;
        var availableStock = b.availableStock;
      });
    };
    {
      bikes = newBikes;
      bookings = old.bookings;
      nextBikeId = old.nextBikeId;
      nextBookingId = old.nextBookingId;
    };
  };
};
