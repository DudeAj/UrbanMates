import React, { useEffect } from "react";
import {
  useForm,
  Controller,
  SubmitHandler,
  FieldError,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

// UI Components
import RoomFormHeader from "../ui/RoomFormHeader";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Radio from "@/components/ui/Radio";
import MultiSelect from "@/components/ui/MultiSelect";
import Textarea from "@/components/ui/Textarea";
import { LiaRupeeSignSolid } from "react-icons/lia";
import { CiLocationOn } from "react-icons/ci";
import { MultiSelectOption } from "@/types";
import {
  GENDER_TYPE,
  HIGHLIGHT_OPTIONS,
  OCCUPANCY_OPTIONS,
  ROOM_TYPE,
  SAVED_FORM_DATA,
} from "@/constant";
import { usePropertyQueries, usePropertyStore } from "@/store/propertyStore";
import { useFlatsStore } from "@/store/flatsStore";
import PlacesAutocomplete from "../ui/PlacesAutocomplete";
import { usePostStore } from "@/store/postStore";
import { useListingQueries } from "@/store/listingStore";
import { useUserQueries } from "@/store/userStore";

// Form validation schema
const schema = yup.object().shape({
  location: yup.string().required("Location is required"),
  gender: yup.string().required("Please select a gender"),
  rent: yup
    .string()
    .required("Rent is required")
    .matches(/^\d+$/, "Rent must be a number"),
  occupancy: yup.string().required("Please select occupancy"),
  // photos: yup
  //   .mixed()
  //   .test("fileCount", "At least one photo is required", (value) => {
  //     return value && (value as FileList).length > 0;
  //   })
  //   .test("fileSize", "File size too large (max 5MB)", (value) => {
  //     if (!value) return true;
  //     const files = Array.from(value as FileList);
  //     return files.every((file) => file.size <= 5 * 1024 * 1024);
  //   })
  //   .test("fileType", "Only image files are allowed", (value) => {
  //     if (!value) return true;
  //     const files = Array.from(value as FileList);
  //     return files.every((file) => file.type.startsWith("image/"));
  //   }),
  highlights: yup
    .array()
    .min(1, "Please select at least one highlight")
    .required("Please select at least one highlight"),
  mobileVisible: yup.boolean().required("Please select mobile visibility"),
  // amenities: yup
  //   .array()
  //   .min(1, "Please select at least one amenity")
  //   .required("Please select at least one amenity"),
  description: yup
    .string()
    .required("Description is required")
    .min(30, "Description must be at least 30 characters"),
  //field for pgInterest
  pgInterest: yup.boolean().required("PG interest is required"),
  teamInterest: yup.boolean().required("Team interest is required"),
});

type FlatFormData = yup.InferType<typeof schema>;

// Form field options

const YES_NO_OPTIONS: RadioOption<boolean>[] = [
  { value: true, label: "Yes" },
  { value: false, label: "No" },
];

const MOBILE_VISIBLE: RadioOption<boolean>[] = [
  {
    label: "Yes! make it public",
    value: true,
  },
  {
    label: "No! keep it private",
    value: false,
  },
];

interface RadioOption<T = string> {
  label: string;
  value: T;
}

const GENDER_OPTIONS: RadioOption<string>[] = GENDER_TYPE.map((type) => ({
  label: type.label,
  value: type.value.toString(),
}));

function AddFlat() {
  const router = useRouter();
  const { currentUser } = useUserQueries();
  const { setOpenModal, setShowForm, selectedProperty, setSelectedProperty } =
    usePostStore();
  const { createProperty } = usePropertyQueries({});
  const { updateListing } = useListingQueries({});

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
    setError,
    setValue,
  } = useForm<FlatFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      location: selectedProperty?.location || "",
      gender: selectedProperty?.gender || GENDER_OPTIONS[0].value,
      rent: selectedProperty?.rent?.toString() || "",
      occupancy: selectedProperty?.occupancy || OCCUPANCY_OPTIONS[0].value,
      highlights: selectedProperty?.highlights || [],
      pgInterest: selectedProperty?.pgInterest || false,
      teamInterest: selectedProperty?.teamInterest || false,
      mobileVisible: selectedProperty?.mobileVisible || false,
      description: selectedProperty?.description || "",
    },
  });

  const onSubmit: SubmitHandler<FlatFormData> = async (data) => {
    if (!currentUser) {
      sessionStorage.setItem(SAVED_FORM_DATA.ADD_FLAT, JSON.stringify(data));
      router.push("/login");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("roomType", ROOM_TYPE.ROOM);

      // Append all form data to FormData
      Object.entries(data).forEach(([key, value]) => {
        if (Array.isArray(value)) {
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

      selectedProperty
        ? await updateListing({ id: selectedProperty._id, data: formData })
        : await createProperty(formData);

      toast.success("Flat added successfully!");
      reset();
      setShowForm(false);
      setOpenModal(false);
      selectedProperty ? router.push("/my-listing") : router.push("/property");
      setSelectedProperty(null);
    } catch (error) {
      console.error("Error creating flat:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to add flat";

      setError("root", {
        type: "manual",
        message: errorMessage,
      });

      toast.error(errorMessage);
    }
  };

  useEffect(() => {
    const data = sessionStorage.getItem(SAVED_FORM_DATA.ADD_FLAT);
    if (data) {
      const parsedData = JSON.parse(data);
      reset(parsedData);
      sessionStorage.removeItem(SAVED_FORM_DATA.ADD_FLAT);
    }
  }, [reset]);

  return (
    <div className="container bg-white mx-auto p-4 md:p-8 rounded">
      <RoomFormHeader
        title="Add your requirement"
        description="So that other users can contact you."
        image="/images/addflat.svg"
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2">
            <Controller
              name="location"
              control={control}
              render={({ field }) => (
                <div className="relative">
                  <PlacesAutocomplete
                    onSelectAddress={(address, latLng) =>
                      console.log("data", address)
                    }
                    onChange={(address) => {
                      setValue("location", address);
                    }}
                    defaultValue={field.value}
                    type="text"
                    placeholder="Enter your location"
                    label="Location"
                    error={errors.location?.message}
                    startIcon={<CiLocationOn />}
                    name={""}
                  />
                </div>
              )}
            />
          </div>
          <div className="col-span-1">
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

        <div className="grid mt-8 grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2">
            <Controller
              name="rent"
              control={control}
              render={({ field }) => (
                <div className="relative">
                  <Input
                    label="Rent"
                    type="number"
                    placeholder="Enter rent amount"
                    {...register("rent")}
                    error={errors.rent?.message}
                    startIcon={<LiaRupeeSignSolid />}
                  />
                </div>
              )}
            />
          </div>
          <div className="col-span-1">
            <Controller
              name="occupancy"
              control={control}
              render={({ field }) => (
                <Radio
                  label="Occupancy"
                  options={OCCUPANCY_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.occupancy?.message}
                />
              )}
            />
          </div>
        </div>

        <div className="mt-8">
          <div>
            <Controller
              name="highlights"
              control={control}
              render={({ field }) => (
                <div>
                  <MultiSelect
                    label="Choose Highlights for your property"
                    name="highlights"
                    options={HIGHLIGHT_OPTIONS.map((opt) => opt.value)}
                    value={
                      Array.isArray(field.value)
                        ? field.value.filter(
                          (v): v is string => typeof v === "string"
                        )
                        : []
                    }
                    onChange={(values) => field.onChange(values)}
                  />
                  {errors.highlights && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.highlights.message}
                    </p>
                  )}
                </div>
              )}
            />
          </div>
        </div>

        <div className="mt-8 grid-cols-1 grid md:grid-cols-4 gap-5">
          {/* <div className="col-span-1">
            <Controller
              name="pgInterest"
              control={control}
              render={({ field }) => (
                <Radio
                  label="Are you interested in PG too?"
                  options={YES_NO_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.pgInterest?.message}
                />
              )}
            />
          </div> */}
          {/* <div className="col-span-1">
            <Controller
              name="teamInterest"
              control={control}
              render={({ field }) => (
                <Radio
                  label="Are you interested in Making Teams?"
                  options={YES_NO_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.teamInterest?.message}
                />
              )}
            />
          </div> */}
          <div className="col-span-1 md:col-span-2">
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

        <div className="mt-8">
          <div>
            <div>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Textarea
                    label="Description"
                    placeholder="Tell us more about your requirement..."
                    name={field.name}
                    value={field.value || ""}
                    onChange={field.onChange}
                    rows={4}
                  />
                )}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <Button
            type="submit"
            className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 px-4 rounded-md font-medium transition-colors"
          >
            {selectedProperty ? "Update Property" : "Submit Request"}
          </Button>
        </div>

        {/* {Object.keys(errors).length > 0 && (
          <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-md">
            <p className="font-medium">Please fix the following errors:</p>
            <ul className="list-none pl-5 mt-2 space-y-1">
              {Object.entries(errors).map(([key, error]) => (
                <li key={key}>
                  {(error as FieldError)?.message || "Invalid field"}
                </li>
              ))}
            </ul>
          </div>
        )} */}
      </form>
    </div>
  );
}

export default AddFlat;
