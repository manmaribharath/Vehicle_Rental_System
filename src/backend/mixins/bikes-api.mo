import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import BikeTypes "../types/bikes";
import BikeLib "../lib/bikes";

mixin (
  accessControlState : AccessControl.AccessControlState,
  bikes : List.List<BikeLib.BikeModel>,
  nextBikeId : { var val : Nat },
) {
  /// List all bike models (public — no auth required)
  public query func listBikeModels() : async [BikeTypes.BikeModelPublic] {
    BikeLib.listAll(bikes);
  };

  /// Get a single bike model by ID (public — no auth required)
  public query func getBikeModel(id : Nat) : async ?BikeTypes.BikeModelPublic {
    BikeLib.getById(bikes, id);
  };

  /// Create a new bike model (admin only)
  public shared ({ caller }) func createBikeModel(req : BikeTypes.CreateBikeModelRequest) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add bike models");
    };
    let id = nextBikeId.val;
    nextBikeId.val += 1;
    bikes.add(BikeLib.new(id, req));
    id;
  };

  /// Delete a bike model (admin only)
  public shared ({ caller }) func deleteBikeModel(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete bike models");
    };
    let removed = BikeLib.remove(bikes, id);
    if (not removed) {
      Runtime.trap("Bike model not found");
    };
  };

  /// Update an existing bike model (admin only)
  public shared ({ caller }) func updateBikeModel(id : Nat, req : BikeTypes.UpdateBikeModelRequest) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update bike models");
    };
    let updated = BikeLib.update(bikes, id, req);
    if (not updated) {
      Runtime.trap("Bike model not found");
    };
  };
};
