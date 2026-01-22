"use client";

import React, { ChangeEvent, useEffect } from "react";
import {
  useForm,
  SubmitHandler,
  useController,
  Controller,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import RoomFormHeader from "../ui/RoomFormHeader";
import Input from "../ui/Input";
import { CiLocationOn } from "react-icons/ci";
import Radio from "../ui/Radio";
import { LiaRupeeSignSolid } from "react-icons/lia";
import Textarea from "../ui/Textarea";
import Files from "../ui/Files";
import MultiSelect from "../ui/MultiSelect";
import Button from "../ui/Button";
import Amenities from "../ui/Amenities";
import {
  AMENITIES,
  FURNISHED,
  FURNISHED_TYPE,
  GENDER_TYPE,
  HIGHLIGHTS,
  OCCUPANCY_OPTIONS,
  ROOM_TYPE,
  SAVED_FORM_DATA,
} from "@/constant";
import { usePropertyQueries } from "@/store/propertyStore";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useFlatsStore } from "@/store/flatsStore";
import { usePostStore } from "@/store/postStore";
import PlacesAutocomplete from "../ui/PlacesAutocomplete";
import { useListingQueries } from "@/store/listingStore";
import { useUserQueries } from "@/store/userStore";

// Extend yup types
declare module "yup" {
  interface MixedSchema {
    fileSize(maxSize: number, message: string): this;
    fileType(types: string[], message: string): this;
  }
}

// Define form data type
interface FormData {
  location: string;
  gender: string;
  rent: string;
  occupancy: string;
  photos: FileList | string[] | null;
  highlights: string[];
  mobileVisible: boolean;
  amenities: string[];
  description: string;
  furnished: FURNISHED;
}

// Define validation schema
const schema = yup.object().shape({
  location: yup.string().required("Location is required"),
  gender: yup.string().required("Please select a gender"),
  rent: yup
    .string()
    .required("Rent is required")
    .matches(/^\d+$/, "Rent must be a number"),
  occupancy: yup.string().required("Please select occupancy"),
  photos: yup
    .mixed()
    .test("file-or-urls", "At least one photo is required", (value) => {
      if (!value) return false;

      // Case 1: FileList (new uploads)
      if (value instanceof FileList) {
        return value.length > 0;
      }

      // Case 2: Array of strings (already uploaded URLs)
      if (Array.isArray(value) && value.every((v) => typeof v === "string")) {
        return value.length > 0;
      }

      return false;
    })
    .test("fileSize", "File size too large (max 5MB)", (value) => {
      if (!value || !(value instanceof FileList)) return true; // only check new uploads
      const files = Array.from(value);
      return files.every((file) => file.size <= 5 * 1024 * 1024);
    })
    .test("fileType", "Only image files are allowed", (value) => {
      if (!value || !(value instanceof FileList)) return true; // only check new uploads
      const files = Array.from(value);
      return files.every((file) => file.type.startsWith("image/"));
    }),

  highlights: yup
    .array()
    .min(1, "Please select at least one highlight")
    .required("Please select at least one highlight"),
  mobileVisible: yup.boolean().required("Please select mobile visibility"),
  amenities: yup.array(),
  // .min(0, "Please select at least one amenity")
  // .required("Please select at least one amenity"),
  description: yup
    .string()
    .required("Description is required")
    .min(30, "Description must be at least 30 characters"),
  furnished: yup
    .mixed<FURNISHED>()
    .oneOf(Object.values(FURNISHED), "Invalid option")
    .required("Please select furnished"),
});

// Constants
interface RadioOption<T = string> {
  label: string;
  value: T;
}

const GENDER_OPTIONS: RadioOption<string>[] = GENDER_TYPE.map((type) => ({
  label: type.label,
  value: type.value.toString(),
}));

const MOBILE_VISIBLE: RadioOption<boolean>[] = [
  { label: "Yes! make it public", value: true },
  { label: "No! keep it private", value: false },
];

const AddRoomForm = () => {
  const { setOpenModal, setShowForm, selectedProperty, setSelectedProperty } =
    usePostStore();
  const { currentUser } = useUserQueries();
  const { updateListing } = useListingQueries({});
  const [removedUrls, setRemovedUrls] = React.useState<string[]>([]);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
    control,
  } = useForm<FormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      highlights: selectedProperty?.highlights || [],
      amenities: selectedProperty?.amenities || [],
      mobileVisible: selectedProperty?.mobileVisible || false,
      gender: selectedProperty?.gender || GENDER_OPTIONS[0].value,
      occupancy: selectedProperty?.occupancy || OCCUPANCY_OPTIONS[0].value,
      //@ts-ignore
      photos: selectedProperty?.images || null,
      description: selectedProperty?.description || "",
      location: selectedProperty?.location || "",
      rent: selectedProperty?.rent?.toString() || "",
      furnished:
        (selectedProperty?.furnished as FURNISHED) || FURNISHED.FURNISHED,
    },
  });
  const router = useRouter();

  const { createProperty, isLoading, error } = usePropertyQueries({});

  const selectedHighlights = watch("highlights") || [];
  const selectedAmenities = watch("amenities") || [];
  const furnishedType = watch("furnished") || FURNISHED.FURNISHED;

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    const formData = new FormData();
    if (!currentUser) {
      sessionStorage.setItem(SAVED_FORM_DATA.ADD_ROOM, JSON.stringify(data));
      router.push("/login");
      return;
    }

    formData.append("roomType", ROOM_TYPE.ROOMMATE);
    // Append all form data to FormData
    Object.entries(data).forEach(([key, value]) => {
      if (key === "photos" && value) {
        // Handle file uploads
        const files = value as FileList;
        Array.from(files).forEach((file) => {
          formData.append("images", file); // Match the API expected field name
        });
      } else if (Array.isArray(value)) {
        // Handle arrays (highlights, amenities)
        value.forEach((item) => {
          formData.append(key, item);
        });
      } else if (typeof value === "boolean") {
        formData.append(key, value.toString());
      } else if (value !== null && value !== undefined) {
        formData.append(key, value as string);
      }
    });
    // 🔥 include removed URLs
    removedUrls.forEach((url) => {
      formData.append("removedUrls", url);
    });

    // Call the createProperty action from the store
    selectedProperty
      ? await updateListing({ id: selectedProperty._id, data: formData })
      : await createProperty(formData);
    reset();
    setShowForm(false);
    setRemovedUrls([]);
    setOpenModal(false);
    selectedProperty ? router.push("/my-listing") : router.push("/property");
    setSelectedProperty(null);
  };

  const handleFileChange = (files: FileList) => {
    if (files && files.length > 0) {
      setValue("photos", files, { shouldValidate: true });
    }
  };

  const handleHighlightsChange = (values: string[]) => {
    setValue("highlights", values, { shouldValidate: true });
  };

  const handleAmenitiesChange = (value: string) => {
    const currentAmenities = watch("amenities") || [];
    const newAmenities = currentAmenities.includes(value)
      ? currentAmenities.filter((item) => item !== value)
      : [...currentAmenities, value];
    setValue("amenities", newAmenities, { shouldValidate: true });
  };

  const handleRadioChange =
    <T,>(field: keyof FormData) =>
      (value: T) => {
        setValue(field, value as any, { shouldValidate: true });
      };

  // Handle success/error messages
  // useEffect(() => {
  //   if (success) {
  //     toast.success(message || "Property created successfully!");
  //     // Optionally reset form or redirect
  //     // reset();
  //     // router.push('/properties');
  //   }
  //   if (error) {
  //     toast.error(error);
  //   }
  // }, [success, error, message, router, reset]);

  useEffect(() => {
    if (furnishedType === FURNISHED.UNFURNISHED) {
      setValue("amenities", [], { shouldValidate: true });
    }
  }, [furnishedType]);
  useEffect(() => {
    const data = sessionStorage.getItem(SAVED_FORM_DATA.ADD_ROOM);
    if (data) {
      const parsedData = JSON.parse(data);
      reset(parsedData);
      sessionStorage.removeItem(SAVED_FORM_DATA.ADD_ROOM);
    }
  }, [reset]);

  return (
    <div className="mx-auto p-4 md:p-8 bg-white rounded">
      <RoomFormHeader
        title="Add your room details"
        description="So that other users can contact you."
        image="/images/addroom.svg"
      />

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
        {/* Location and Gender */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <Controller
              name="location"
              control={control}
              render={({ field }) => (
                <PlacesAutocomplete
                  {...field} // gives value + onChange
                  label="Location"
                  placeholder="Enter your location"
                  type="text"
                  startIcon={<CiLocationOn />}
                  error={errors.location?.message}
                  onSelectAddress={(address, latLng) => {
                    field.onChange(address); // update RHF state
                    console.log("Selected:", address, latLng);
                  }}
                />
              )}
            />
          </div>
          <div>
            <Controller
              name="gender"
              control={control}
              render={({ field }) => (
                <Radio
                  label="Gender"
                  options={GENDER_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.gender?.message}
                />
              )}
            />
          </div>
        </div>

        {/* Rent and Occupancy */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <Input
              placeholder="5000"
              label="Approx Rent (₹)"
              type="text"
              {...register("rent")}
              error={errors.rent?.message}
              startIcon={<LiaRupeeSignSolid />}
            />
          </div>
          <div>
            <Radio<string>
              label="Occupancy Type"
              options={OCCUPANCY_OPTIONS}
              value={watch("occupancy")}
              onChange={handleRadioChange<string>("occupancy")}
              error={errors.occupancy?.message}
            />
          </div>
        </div>

        {/* Photos */}
        <div>
          <Files
            name="photos"
            label="Upload Photos"
            placeholder="Upload photos of your room"
            onChange={handleFileChange}
            maxSize={5}
            initialPreviews={selectedProperty?.images || []} // pass old images
            onRemoveUrl={(url) => setRemovedUrls((prev) => [...prev, url])}
          />
          {errors.photos && (
            <p className="mt-1 text-sm text-red-500">{errors.photos.message}</p>
          )}
        </div>

        {/* Highlights */}
        <div>
          <MultiSelect
            name="highlights"
            label="Choose Highlights for your room"
            options={HIGHLIGHTS}
            value={selectedHighlights}
            onChange={handleHighlightsChange}
          />
          {errors.highlights && (
            <p className="mt-1 text-sm text-red-500">
              {errors.highlights.message}
            </p>
          )}
        </div>

        {/* Mobile Visibility */}
        <div className="grid grid-cols-2 bg-gray-50 p-2 md:p-4 rounded-lg">
          <div className="col-span-2 md:col-span-1">
            <Controller
              name="mobileVisible"
              control={control}
              render={({ field }) => (
                <Radio
                  label="Do you want to make your mobile visible to other users?"
                  options={MOBILE_VISIBLE}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.mobileVisible?.message}
                />
              )}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Controller
              name="furnished"
              control={control}
              render={({ field }) => (
                <Radio
                  label="Furnished Status"
                  options={FURNISHED_TYPE}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.furnished?.message}
                />
              )}
            />
          </div>
        </div>
        {/* Amenities */}

        <div>
          <Amenities
            cols={6}
            options={AMENITIES}
            value={selectedAmenities}
            disabled={furnishedType === FURNISHED.UNFURNISHED}
            onChange={handleAmenitiesChange}
          />
        </div>

        {/* Description */}
        <div>
          <div>
            <Textarea
              placeholder="Enter your description (minimum 30 characters)"
              label="Description"
              rows={6}
              {...register("description")}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <Button
            type="submit"
            className="w-full md:w-auto px-8 py-3 text-lg bg-[#7065F0] hover:bg-[#5a52c0]"
          >
            Submit
          </Button>

          {/* {Object.keys(errors).length > 0 && (
            <div className="mt-3 p-3 bg-red-50 text-red-600 rounded-md text-sm">
              <p className="font-medium">Please fix the following errors:</p>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                {Object.entries(errors).map(([field, error]) => (
                  <li key={field}>{error.message}</li>
                ))}
              </ul>
            </div>
          )} */}
        </div>
      </form>
    </div>
  );
};

export default AddRoomForm;
