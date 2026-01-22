// ZUSTAND STORE
// src/store/flatsStore.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { flatsApi, type Flat } from "@/lib/api";

// Extend the Flat interface with any additional client-side only properties
export interface FlatWithExtras extends Flat {
  // Add any client-side only properties here if needed
}

interface FlatsState {
  flats: FlatWithExtras[];
  filteredFlats: FlatWithExtras[];
  isLoading: boolean;
  error: string | null;
  filters: {
    minPrice?: number;
    maxPrice?: number;
    minBedrooms?: number;
    location?: string;
    amenities?: string[];
    availableFrom?: string;
  };

  setFlats: (flats: FlatWithExtras[]) => void;
  setFilters: (filters: Partial<FlatsState["filters"]>) => void;
  applyFilters: () => void;
}

// Helper function to transform API flat to store flat
// const transformFlat = (apiFlat: any): FlatWithExtras => {
//   return {
//     ...apiFlat,
//     // Add any transformations here if needed
//   };
// };

export const useFlatsStore = create<FlatsState>()(
  devtools(
    (set, get) => ({
      flats: [],
      filteredFlats: [],
      isLoading: false,
      error: null,
      filters: {},
      setFlats: (flats) =>
        set({
          flats,
          filteredFlats: flats,
        }),

      setFilters: (filters) =>
        set({
          filters: { ...get().filters, ...filters },
        }),

      applyFilters: () => {
        const { flats, filters } = get();

        const filtered = flats.filter((flat) => {
          // Filter by price
          if (filters.minPrice && (flat.rent || 0) < filters.minPrice)
            return false;
          if (filters.maxPrice && (flat.rent || 0) > filters.maxPrice)
            return false;

          // Add other filters as needed
          return true;
        });

        set({ filteredFlats: filtered });
      },
    }),
    {
      name: "flats-storage",
    }
  )
);
