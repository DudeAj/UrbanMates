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

export default function Property() {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<IFilters>({
    page: 1,
    limit: 10,
    city: searchParams.get("q") || "",
    roomType: "",
  });

  const { properties = [], isLoading, error } = usePropertyQueries({ filters });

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

  if (error) {
    return (
      <div className="bg-white p-8 text-center">
        <h2 className="text-xl font-semibold text-red-600">
          Error loading properties
        </h2>
        <p className="text-gray-600 mt-2 text-sm">
          {error.message || "Please try again later"}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <Filters filters={filters} setFilters={setFilters} />
      {properties.length === 0 && !isLoading ? (
        <div className="bg-white w-full px-4 md:px-48 text-center h-[50vh] flex items-center justify-center">
          <div className="p-16 w-full border border-dashed px-8 border-[#7065F0] rounded">
            <img
              src="/images/not-found.svg"
              alt=""
              className="w-56 h-56 mx-auto"
            />
            <p className="text-gray-400 mt-5 text-sm">
              No listings found. Try adjusting your filters or search in a
              nearby location.
            </p>
          </div>
        </div>
      ) : (
        <>
          {" "}
          <div className="bg-white px-4 md:px-8 lg:px-48 pb-10 grid grid-cols-1 lg:grid-cols-2 gap-2.5 md:gap-5 lg:gap-10">
            {!isLoading
              ? properties
                  .filter(
                    (property) =>
                      property.isActive &&
                      property.user._id !== currentUser?._id
                  )
                  .map((property) => (
                    <Listing key={property._id} property={property} />
                  ))
              : [1, 2, 3, 4, 5, 6].map((item) => (
                  <ListingSkeleton key={item} />
                ))}
          </div>
          <div className="flex justify-center mb-10">
            {properties.length >= filters.limit && (
              <Button onClick={handleLoadMore}>Load More</Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
