// src/app/property/page.tsx
"use client";
import Filters from "@/components/ui/Filters";
import Listing from "@/components/ui/Listing";
import { useEffect, useState } from "react";
import ListingSkeleton from "@/components/skeleton/ListingSkeleton";
import { IFilters } from "@/types";
import { useSearchParams } from "next/navigation";
import { usePropertyQueries } from "@/store/propertyStore";
import Button from "@/components/ui/Button";
import { useUserQueries } from "@/store/userStore";
import { HiOutlineArrowLeft } from "react-icons/hi";
import Modal from "@/components/ui/Modal";
import Dialog from "@/components/ui/Dialog";
import { IProperty } from "@/lib/db/models/Property";
import { useListingQueries } from "@/store/listingStore";

export default function Property() {
  const searchParams = useSearchParams();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<IProperty | null>(
    null
  );
  const [filters, setFilters] = useState<IFilters>({
    page: 1,
    limit: 10,
    city: searchParams.get("q") || "",
    gender: "",
    roomType: "",
  });

  const {
    listings = [],
    isLoading,
    error,
    deleteListing,
  } = useListingQueries({ filters });

  const { currentUser } = useUserQueries();

  // Update filters when URL search params change
  useEffect(() => {
    const city = searchParams.get("q") || "";
    if (city) {
      setFilters((prev) => ({ ...prev, city }));
    }
  }, [searchParams]);

  const handleLoadMore = () => {
    setFilters((prev) => ({ ...prev, page: prev.page + 1 }));
  };

  const handleDelete = (listing: IProperty) => {
    setIsDialogOpen(true);
    setSelectedProperty(listing);
  };

  const handleConfirmDelete = () => {
    if (!selectedProperty) return;
    deleteListing(selectedProperty._id);
    setIsDialogOpen(false);
    setSelectedProperty(null);
  };

  if (error) {
    return (
      <div className="bg-white p-8 text-center">
        <h2 className="text-xl font-semibold text-red-600">
          Error loading listings
        </h2>
        <p className="text-gray-600 mt-2">
          {error.message || "Please try again later"}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-[50vh]">
      <Dialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)}>
        <div className="flex w-full rounded overflow-hidden flex-col h-full justify-between">
          <div className="flex flex-col justify-between gap-2 p-5">
            <h2 className="text-2xl font-normal">Delete Listing</h2>
            <p className="text-gray-400">
              Are you sure you want to delete this listing?
            </p>
          </div>
          <div className="flex gap-2 w-full justify-end bg-gray-100 px-5 py-2">
            <button
              onClick={() => setIsDialogOpen(false)}
              className="rounded-sm flex hover:cursor-pointer hover:shadow-md items-center font-normal gap-1 text-xs text-[#202020] bg-white px-4 p-2 border border-gray-400"
            >
              Cancel
            </button>
            <Button bgColor="#d03711" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </div>
        </div>
      </Dialog>
      {/* <Filters filters={filters} setFilters={setFilters} /> */}
      <p className="text-xl md:text-lg px-4 md:px-8 lg:px-48 text-[#232957] font-semibold text-left my-5 flex gap-2 items-center">
        My Listing
      </p>
      {listings?.length === 0 && !isLoading ? (
        <div className="bg-white w-full px-4 md:px-48 text-center py-5 min-h-[50vh] flex items-center justify-center">
          <div className="p-20 w-full px-8 border border-dashed lg:px-48 border-[#7065F0] rounded">
            <img src="/images/not-found.svg" alt="" className="w-56 h-56 mx-auto" />
            <p className="text-gray-400 mt-8 text-sm">
              No listings found. Please add new listing.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white px-4 md:px-8 lg:px-48 pb-10 grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-10">
            {!isLoading
              ? listings
                .filter(
                  (listing) =>
                    listing.isActive && listing.user._id === currentUser?._id
                )
                .map((listing) => (
                  <Listing
                    hideButton={true}
                    key={listing._id}
                    property={listing}
                    setSelectedProperty={handleDelete}
                  />
                ))
              : [1, 2, 3, 4, 5, 6].map((item) => (
                <ListingSkeleton key={item} />
              ))}
          </div>
          <div className="flex justify-center mb-10">
            {listings.length >= filters.limit && (
              <Button onClick={handleLoadMore}>Load More</Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
