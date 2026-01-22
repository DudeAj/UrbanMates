// src/store/userStore.ts
import { IProperty } from "@/lib/db/models";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface ListingOption {
  id: number;
  type: string;
  title: string;
  description: string;
  image: string;
  bg: string;
  color: string;
  componentKey: "AddFlat" | "AddRoomForm";
}

interface PostState {
  isLoading: boolean;
  error: string | null;
  selectedProperty: IProperty | null;
  setSelectedProperty: (property: IProperty | null) => void;
  openModal: boolean;
  showForm: boolean;
  selectedForm: ListingOption | null;
  setOpenModal: (openModal: boolean) => void;
  setReportModal: (reportModal: boolean) => void;
  reportModal: boolean;
  preferencesModalOpen: boolean;
  setPreferencesModalOpen: (preferencesModalOpen: boolean) => void;
  posts: ListingOption[];
  setShowForm: (showForm: boolean) => void;
  setSelectedForm: (selectedForm: ListingOption | null) => void;
  handleSelect: (item: any) => void;
}

export const usePostStore = create<PostState>()(
  devtools((set, get) => ({
    isLoading: false,
    error: null,
    showForm: false,
    selectedForm: null,
    openModal: false,
    reportModal: false,
    preferencesModalOpen:false,
    selectedProperty: null,
    posts: [
      {
        id: 1,
        type: "flat",
        title: "Need Room",
        description: "with roommate",
        image: "/images/roommate.png",
        bg: "bg-[#DEE4FD]",
        color: "#7289de",
        componentKey: "AddFlat",
      },
      {
        id: 2,
        type: "roommate",
        title: "Need Roommate",
        description: "for your room",
        image: "/images/flat.png",
        bg: "bg-[#F2EBD9]",
        color: "#BD993C",
        componentKey: "AddRoomForm",
      },
    ],
    setShowForm: (showForm: boolean) => set({ showForm }),
    handleSelect: (item: any) => {
      set({
        showForm: true,
        selectedForm: item,
      });
      if (!get().openModal) {
        set({
          openModal: true,
        });
      }
    },
    setSelectedProperty: (property: IProperty | null) =>
      set({
        selectedProperty: property,
      }),
    setOpenModal: (openModal: boolean) => set({ openModal }),
    setReportModal: (reportModal: boolean) => set({ reportModal }),
    setPreferencesModalOpen: (preferencesModalOpen: boolean) => set({ preferencesModalOpen }),
    setSelectedForm: (selectedForm: ListingOption | null) =>
      set({ selectedForm }),
  }))
);
