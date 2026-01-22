// src/store/propertyStore.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { IProperty } from "@/lib/db/models/Property";
import { IFilters } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

// API functions using TanStack Query
const propertyAPI = {
  fetchProperties: async (
    filters?: IFilters
  ): Promise<{ data: IProperty[] }> => {
    const filterQuery = Object.entries(filters || {})
      .filter(([_, value]) => value)
      .map(([key, value]) => `${key}=${value}`)
      .join("&");

    const response = await fetch(`/api/property?${filterQuery}`);
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to fetch properties");
    }
    return response.json();
  },

  fetchPropertyById: async (id: string): Promise<{ data: IProperty }> => {
    const response = await fetch(`/api/property/${id}`);
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to fetch property");
    }
    return response.json();
  },

  createProperty: async (
    propertyData: FormData
  ): Promise<{ data: IProperty }> => {
    const response = await fetch("/api/property", {
      method: "POST",
      body: propertyData,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to create property");
    }
    return data;
  },

  updateProperty: async (
    id: string,
    propertyData: FormData
  ): Promise<{ data: IProperty }> => {
    const response = await fetch(`/api/property/${id}`, {
      method: "PUT",
      body: propertyData,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to update property");
    }
    return data;
  },

  deleteProperty: async (id: string): Promise<{ success: boolean }> => {
    const response = await fetch(`/api/property/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to delete property");
    }
    return { success: true };
  },
};

// React Query hooks
export const usePropertyQueries = ({ filters }: { filters?: IFilters }) => {
  const queryClient = useQueryClient();

  // Fetch all properties
  const {
    data: properties,
    isLoading: isLoadingProperties,
    error: propertiesError,
  } = useQuery({
    queryKey: ["properties", filters], // Use filters in queryKey
    queryFn: () => propertyAPI.fetchProperties(filters).then((res) => res.data),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Create property mutation
  const createPropertyMutation = useMutation({
    mutationFn: propertyAPI.createProperty,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      return data.data;
    },
  });

  // Update property mutation
  const updatePropertyMutation = useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      propertyAPI.updateProperty(id, formData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["property", variables.id] });
      return data.data;
    },
  });

  // Delete property mutation
  const deletePropertyMutation = useMutation({
    mutationFn: propertyAPI.deleteProperty,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.removeQueries({ queryKey: ["property", id] });
      return { success: true };
    },
  });

  return {
    // Queries
    properties,
    // Mutations
    createProperty: createPropertyMutation.mutateAsync,
    updateProperty: updatePropertyMutation.mutateAsync,
    deleteProperty: deletePropertyMutation.mutateAsync,
    // Loading and error states
    isLoading:
      isLoadingProperties ||
      createPropertyMutation.isPending ||
      updatePropertyMutation.isPending ||
      deletePropertyMutation.isPending,
    error:
      propertiesError ||
      createPropertyMutation.error ||
      updatePropertyMutation.error ||
      deletePropertyMutation.error,
  };
};

// Hook to fetch a single property by ID
export const useProperty = (id: string) => {
  return useQuery({
    queryKey: ["property", id],
    queryFn: () => propertyAPI.fetchPropertyById(id).then((res) => res.data),
    enabled: !!id, // Only run query if id is available
  });
};

// Zustand store for UI state only
interface PropertyState {
  currentProperty: IProperty | null;
  success: boolean;
  showImageModal: boolean;
  message: string | null;
  setCurrentProperty: (property: IProperty | null) => void;
  setShowImageModal: (showImageModal: boolean) => void;
  setSuccess: (message: string) => void;
  clearSuccess: () => void;
}

export const usePropertyStore = create<PropertyState>()(
  devtools((set) => ({
    currentProperty: null,
    success: false,
    showImageModal: false,
    message: null,

    setCurrentProperty: (property) => set({ currentProperty: property }),

    setShowImageModal: (showImageModal: boolean) => set({ showImageModal }),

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
