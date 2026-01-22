// src/app/saved-listings/page.tsx
"use client";
import Listing from "@/components/ui/Listing";
import { useState } from "react";
import ListingSkeleton from "@/components/skeleton/ListingSkeleton";
import { IProperty } from "@/lib/db/models/Property";
import { useSavedListings } from "@/store/listingStore";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export default function SavedListings() {
    const { savedListings, isLoading, error } = useSavedListings();
    const queryClient = useQueryClient();

    // Unlike mutation to remove from saved listings
    const unlikeMutation = useMutation({
        mutationFn: async (propertyId: string) => {
            const response = await fetch("/api/liked", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ propertyId }),
            });
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || "Failed to update like status");
            }
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["savedListings"] });
            queryClient.invalidateQueries({ queryKey: ["properties"] });
            toast.success("Removed from saved listings");
        },
        onError: (error: Error) => {
            toast.error(error.message || "Failed to update like status");
        },
    });

    if (error) {
        return (
            <div className="bg-white p-8 text-center">
                <h2 className="text-xl font-semibold text-red-600">
                    Error loading saved listings
                </h2>
                <p className="text-gray-600 mt-2">
                    {error.message || "Please try again later"}
                </p>
            </div>
        );
    }

    return (
        <div className="bg-white min-h-[50vh]">
            <p className="text-xl md:text-lg px-4 md:px-8 lg:px-48 text-[#232957] font-semibold text-left my-5 flex gap-2 items-center">
                Saved Listings
            </p>
            {savedListings?.length === 0 && !isLoading ? (
                <div className="bg-white w-full px-4 md:px-48 text-center py-5 min-h-[50vh] flex items-center justify-center">
                    <div className="p-20 w-full px-8 border border-dashed lg:px-48 border-[#7065F0] rounded">
                        <img src="/images/not-found.svg" alt="" className="w-56 h-56 mx-auto" />
                        <p className="text-gray-400 mt-8 text-sm">
                            No saved listings found. Start exploring properties and save your favorites!
                        </p>
                    </div>
                </div>
            ) : (
                <>
                    <div className="bg-white px-4 md:px-8 lg:px-48 pb-10 grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-10">
                        {!isLoading
                            ? savedListings.map((listing) => (
                                <Listing
                                    key={listing._id}
                                    property={listing}
                                />
                            ))
                            : [1, 2, 3, 4, 5, 6].map((item) => (
                                <ListingSkeleton key={item} />
                            ))}
                    </div>
                </>
            )}
        </div>
    );
}
