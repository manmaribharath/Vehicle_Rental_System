import { useCallback, useState } from "react";
import type { BikeModel } from "../types";

const STORAGE_KEY = "bikeride_bikes";
const STORAGE_VERSION = "v3-admin-only"; // bump to clear legacy hardcoded data

function loadBikes(): BikeModel[] {
  try {
    const versionKey = `${STORAGE_KEY}_version`;
    const storedVersion = localStorage.getItem(versionKey);
    if (storedVersion !== STORAGE_VERSION) {
      // Bust stale cache with hardcoded bikes
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(versionKey, STORAGE_VERSION);
      return [];
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as BikeModel[];
    }
  } catch {
    // ignore
  }
  return [];
}

function saveBikes(bikes: BikeModel[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bikes));
  } catch {
    // ignore
  }
}

let globalBikes = loadBikes();
const listeners: Set<() => void> = new Set();

function notifyListeners() {
  for (const fn of listeners) fn();
}

export function useBikes() {
  const [, forceUpdate] = useState(0);

  const rerender = useCallback(() => forceUpdate((n) => n + 1), []);

  useState(() => {
    listeners.add(rerender);
    return () => listeners.delete(rerender);
  });

  const bikes = globalBikes;

  const addBike = useCallback(
    (bike: Omit<BikeModel, "id" | "availableStock">) => {
      const newBike: BikeModel = {
        ...bike,
        id: Date.now().toString(),
        availableStock: bike.totalStock,
      };
      globalBikes = [...globalBikes, newBike];
      saveBikes(globalBikes);
      notifyListeners();
    },
    [],
  );

  const updateBike = useCallback(
    (id: string, updates: Partial<Omit<BikeModel, "id">>) => {
      globalBikes = globalBikes.map((b) =>
        b.id === id ? { ...b, ...updates } : b,
      );
      saveBikes(globalBikes);
      notifyListeners();
    },
    [],
  );

  const removeBike = useCallback((id: string) => {
    globalBikes = globalBikes.filter((b) => b.id !== id);
    saveBikes(globalBikes);
    notifyListeners();
  }, []);

  const decrementStock = useCallback((id: string) => {
    globalBikes = globalBikes.map((b) =>
      b.id === id && b.availableStock > 0
        ? { ...b, availableStock: b.availableStock - 1 }
        : b,
    );
    saveBikes(globalBikes);
    notifyListeners();
  }, []);

  const incrementStock = useCallback((id: string) => {
    globalBikes = globalBikes.map((b) =>
      b.id === id && b.availableStock < b.totalStock
        ? { ...b, availableStock: b.availableStock + 1 }
        : b,
    );
    saveBikes(globalBikes);
    notifyListeners();
  }, []);

  const getBike = useCallback(
    (id: string) => bikes.find((b) => b.id === id),
    [bikes],
  );

  return {
    bikes,
    addBike,
    updateBike,
    removeBike,
    decrementStock,
    incrementStock,
    getBike,
  };
}
