import List "mo:core/List";
import Types "../types/bikes";

module {
  public type BikeModel = Types.BikeModel;
  public type BikeModelPublic = Types.BikeModelPublic;
  public type CreateBikeModelRequest = Types.CreateBikeModelRequest;
  public type UpdateBikeModelRequest = Types.UpdateBikeModelRequest;

  public func toPublic(self : BikeModel) : BikeModelPublic {
    {
      id = self.id;
      name = self.name;
      description = self.description;
      image = self.image;
      dailyRate = self.dailyRate;
      totalStock = self.totalStock;
      availableStock = self.availableStock;
    };
  };

  public func new(id : Nat, req : CreateBikeModelRequest) : BikeModel {
    {
      id;
      name = req.name;
      description = req.description;
      image = req.image;
      dailyRate = req.dailyRate;
      totalStock = req.totalStock;
      var availableStock = req.totalStock;
    };
  };

  public func listAll(bikes : List.List<BikeModel>) : [BikeModelPublic] {
    bikes.map<BikeModel, BikeModelPublic>(func(b) { toPublic(b) }).toArray();
  };

  public func getById(bikes : List.List<BikeModel>, id : Nat) : ?BikeModelPublic {
    let found = bikes.findIndex(func(b : BikeModel) : Bool { b.id == id });
    switch (found) {
      case (?i) ?toPublic(bikes.at(i));
      case null null;
    };
  };

  /// Decrement availableStock by 1. Returns false if none available or not found.
  public func decrementStock(bikes : List.List<BikeModel>, id : Nat) : Bool {
    let found = bikes.findIndex(func(b : BikeModel) : Bool { b.id == id });
    switch (found) {
      case (?i) {
        let b = bikes.at(i);
        if (b.availableStock == 0) return false;
        b.availableStock -= 1;
        true;
      };
      case null false;
    };
  };

  /// Increment availableStock by 1, capped at totalStock. Returns false if bike not found.
  public func incrementStock(bikes : List.List<BikeModel>, id : Nat) : Bool {
    let found = bikes.findIndex(func(b : BikeModel) : Bool { b.id == id });
    switch (found) {
      case (?i) {
        let b = bikes.at(i);
        if (b.availableStock < b.totalStock) {
          b.availableStock += 1;
        };
        true;
      };
      case null false;
    };
  };

  /// Remove a bike model by id. Returns false if not found.
  public func remove(bikes : List.List<BikeModel>, id : Nat) : Bool {
    let sizeBefore = bikes.size();
    let keep = bikes.filter(func(b : BikeModel) : Bool { b.id != id });
    bikes.clear();
    bikes.append(keep);
    bikes.size() < sizeBefore;
  };

  /// Update an existing bike model. Returns false if not found.
  public func update(bikes : List.List<BikeModel>, id : Nat, req : UpdateBikeModelRequest) : Bool {
    let found = bikes.findIndex(func(b : BikeModel) : Bool { b.id == id });
    switch (found) {
      case (?i) {
        let b = bikes.at(i);
        // Clamp availableStock to new totalStock if it was reduced
        let newAvailable = if (b.availableStock > req.totalStock) req.totalStock else b.availableStock;
        bikes.put(i, {
          id = b.id;
          name = req.name;
          description = req.description;
          image = req.image;
          dailyRate = req.dailyRate;
          totalStock = req.totalStock;
          var availableStock = newAvailable;
        });
        true;
      };
      case null false;
    };
  };
};
