import Storage "mo:caffeineai-object-storage/Storage";
import Common "common";

module {
  public type BikeModelId = Common.BikeModelId;

  public type BikeModel = {
    id : BikeModelId;
    name : Text;
    description : Text;
    image : Storage.ExternalBlob;
    dailyRate : Nat;
    totalStock : Nat;
    var availableStock : Nat;
  };

  // Shared (API-safe) version without mutable fields
  public type BikeModelPublic = {
    id : BikeModelId;
    name : Text;
    description : Text;
    image : Storage.ExternalBlob;
    dailyRate : Nat;
    totalStock : Nat;
    availableStock : Nat;
  };

  public type CreateBikeModelRequest = {
    name : Text;
    description : Text;
    image : Storage.ExternalBlob;
    dailyRate : Nat;
    totalStock : Nat;
  };

  public type UpdateBikeModelRequest = {
    name : Text;
    description : Text;
    image : Storage.ExternalBlob;
    dailyRate : Nat;
    totalStock : Nat;
  };
};
