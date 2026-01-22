// src/store/propertyStore.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { IProperty } from "@/lib/db/models/Property";
import { IFilters } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

// API functions using TanStack Query
const listingAPI = {
  fetchListings: async (filters?: IFilters): Promise<{ data: IProperty[] }> => {
    const filterQuery = Object.entries(filters || {})
      .filter(([_, value]) => value)
      .map(([key, value]) => `${key}=${value}`)
      .join("&");

    const response = await fetch(`/api/listing?${filterQuery}`);
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to fetch listings");
    }
    return response.json();
  },

  fetchListingById: async (id: string): Promise<{ data: IProperty }> => {
    const response = await fetch(`/api/listing/${id}`);
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to fetch listing");
    }
    return response.json();
  },

  createListing: async (
    propertyData: FormData
  ): Promise<{ data: IProperty }> => {
    const response = await fetch("/api/listing", {
      method: "POST",
      body: propertyData,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to create listing");
    }
    return data;
  },

  updateListing: async (
    id: string,
    propertyData: FormData
  ): Promise<{ data: IProperty }> => {
    const response = await fetch(`/api/listing/${id}`, {
      method: "PUT",
      body: propertyData,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to update listing");
    }
    return data;
  },

  deleteListing: async (id: string): Promise<{ success: boolean }> => {
    const response = await fetch(`/api/listing/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to delete listing");
    }
    return { success: true };
  },

  fetchSavedListings: async (): Promise<{ data: IProperty[] }> => {
    const response = await fetch("/api/saved-listings");
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to fetch saved listings");
    }
    return response.json();
  },
};

// React Query hooks
export const useListingQueries = ({ filters }: { filters?: IFilters }) => {
  const queryClient = useQueryClient();

  // Fetch all listings
  const {
    data: listings,
    isLoading: isLoadingListings,
    error: listingsError,
  } = useQuery({
    queryKey: ["listings", filters], // Use filters in queryKey
    queryFn: () => listingAPI.fetchListings(filters).then((res) => res.data),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Create listing mutation
  const createListingMutation = useMutation({
    mutationFn: listingAPI.createListing,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      return data.data;
    },
  });

  // Update listing mutation
  const updateListingMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) =>
      listingAPI.updateListing(id, data),
    onSuccess: (data, variables) => {
      // Invalidate both the specific listing and all listings queries
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      queryClient.invalidateQueries({ queryKey: ["listing", variables.id] });
      return data.data;
    },
  });

  // Delete listing mutation
  const deleteListingMutation = useMutation({
    mutationFn: (id: string) => listingAPI.deleteListing(id),
    onSuccess: () => {
      // Invalidate all listings queries
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      return { success: true };
    },
  });

  return {
    // Queries
    listings,
    // Mutations
    createListing: createListingMutation.mutateAsync,
    updateListing: updateListingMutation.mutateAsync,
    deleteListing: deleteListingMutation.mutateAsync,
    // Loading and error states
    isLoading:
      isLoadingListings ||
      createListingMutation.isPending ||
      updateListingMutation.isPending ||
      deleteListingMutation.isPending,
    error:
      listingsError ||
      createListingMutation.error ||
      updateListingMutation.error ||
      deleteListingMutation.error,
  };
};

// Hook to fetch a single listing by ID
export const useListing = (id: string) => {
  return useQuery({
    queryKey: ["listing", id],
    queryFn: () => listingAPI.fetchListingById(id).then((res) => res.data),
    enabled: !!id, // Only run query if id is available
  });
};

// Hook to fetch saved/liked listings
export const useSavedListings = () => {
  const {
    data: savedListings,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["savedListings"],
    queryFn: () => listingAPI.fetchSavedListings().then((res) => res.data),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  return {
    savedListings: savedListings || [],
    isLoading,
    error,
    refetch,
  };
};

// Zustand store for UI state only
interface ListingState {
  currentListing: IProperty | null;
  success: boolean;
  message: string | null;
  setCurrentListing: (listing: IProperty | null) => void;
  setSuccess: (message: string) => void;
  clearSuccess: () => void;
}

export const useListingStore = create<ListingState>()(
  devtools((set) => ({
    currentListing: null,
    success: false,
    message: null,

    setCurrentListing: (listing) => set({ currentListing: listing }),

    setSuccess: (message) =>
      set({
        success: true,
        message,
      }),

    clearSuccess: () =>
      set({
        success: false,
        message: null,
      }),
  }))
);
