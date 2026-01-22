// src/components/forms/FlatForm.tsx
import { useForm } from "react-hook-form";
import { useState } from "react";
import { FlatDetails } from "@/lib/types/flat";

interface FlatFormProps {
  onSubmit: (data: Partial<FlatDetails>) => void;
  initialData?: Partial<FlatDetails>;
}

export const FlatForm: React.FC<FlatFormProps> = ({
  onSubmit,
  initialData = {},
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Partial<FlatDetails>>({
    defaultValues: initialData,
  });

  const [amenities, setAmenities] = useState<string[]>(
    initialData.amenities || []
  );
  const commonAmenities = [
    "WiFi",
    "Washing Machine",
    "Dishwasher",
    "Parking",
    "Garden",
    "Gym",
    "Balcony",
  ];

  const handleAmenityToggle = (amenity: string) => {
    if (amenities.includes(amenity)) {
      setAmenities(amenities.filter((a) => a !== amenity));
    } else {
      setAmenities([...amenities, amenity]);
    }
  };

  const handleFormSubmit = (data: Partial<FlatDetails>) => {
    onSubmit({
      ...data,
      amenities,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700"
        >
          Title
        </label>
        <input
          id="title"
          type="text"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          {...register("title", { required: "Title is required" })}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700"
        >
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          {...register("description", { required: "Description is required" })}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="price"
            className="block text-sm font-medium text-gray-700"
          >
            Monthly Rent
          </label>
          <div className="mt-1 relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              id="price"
              type="number"
              className="pl-7 block w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              placeholder="0.00"
              {...register("rent", {
                required: "Price is required",
                min: { value: 1, message: "Price must be positive" },
              })}
            />
          </div>
          {errors.rent && (
            <p className="mt-1 text-sm text-red-600">{errors.rent.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="bedroomCount"
            className="block text-sm font-medium text-gray-700"
          >
            Bedrooms
          </label>
          <input
            id="bedroomCount"
            type="number"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            {...register("bedroomCount", {
              required: "Bedroom count is required",
              min: { value: 1, message: "Must have at least 1 bedroom" },
            })}
          />
          {errors.bedroomCount && (
            <p className="mt-1 text-sm text-red-600">
              {errors.bedroomCount.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="bathroomCount"
            className="block text-sm font-medium text-gray-700"
          >
            Bathrooms
          </label>
          <input
            id="bathroomCount"
            type="number"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            {...register("bathroomCount", {
              required: "Bathroom count is required",
              min: { value: 1, message: "Must have at least 1 bathroom" },
            })}
          />
          {errors.bathroomCount && (
            <p className="mt-1 text-sm text-red-600">
              {errors.bathroomCount.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-700">Location</h3>
        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="city"
              className="block text-sm font-medium text-gray-700"
            >
              City
            </label>
            <input
              id="city"
              type="text"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              {...register("location", { required: "City is required" })}
            />
            {errors.location && (
              <p className="mt-1 text-sm text-red-600">
                {errors.location.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="availableFrom"
          className="block text-sm font-medium text-gray-700"
        >
          Available From
        </label>
        <input
          id="availableFrom"
          type="date"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          {...register("availableFrom", {
            required: "Availability date is required",
          })}
        />
        {errors.availableFrom && (
          <p className="mt-1 text-sm text-red-600">
            {errors.availableFrom.message}
          </p>
        )}
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-700">Amenities</h3>
        <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
          {commonAmenities.map((amenity) => (
            <div key={amenity} className="flex items-center">
              <input
                id={`amenity-${amenity}`}
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={amenities.includes(amenity)}
                onChange={() => handleAmenityToggle(amenity)}
              />
              <label
                htmlFor={`amenity-${amenity}`}
                className="ml-2 block text-sm text-gray-700"
              >
                {amenity}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Images
        </label>
        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
          <div className="space-y-1 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="flex text-sm text-gray-600">
              <label
                htmlFor="file-upload"
                className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-[#7A5CE0] focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
              >
                <span>Upload files</span>
                <input
                  id="file-upload"
                  name="file-upload"
                  type="file"
                  className="sr-only"
                  multiple
                />
              </label>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
          </div>
        </div>
      </div>

      <div>
        <button
          type="submit"
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Save Flat Listing
        </button>
      </div>
    </form>
  );
};
