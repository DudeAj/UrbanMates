"use client";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Radio from "@/components/ui/Radio";
import { GENDER, GENDER_TYPE } from "@/constant";
import { useEffect, useState } from "react";
import { HiOutlineExclamationCircle } from "react-icons/hi";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useUserQueries } from "@/store/userStore";
import toast from "react-hot-toast";
import ProfilePageSkeleton from "./ProfileSkeleton";
import Dialog from "@/components/ui/Dialog";
import { randomImageSelector } from "@/helper/randomImages";

// ✅ Yup schema
const schema = yup.object().shape({
  name: yup.string().required("Name is required"),
  phoneNumber: yup
    .string()
    .required("Phone number is required")
    .matches(/^[0-9]{10}$/, "Phone number must be 10 digits"),
  gender: yup.string().required("Gender is required"),
  image: yup
    .mixed<File>()
    .nullable()

    .test("fileSize", "File size too large (max 5MB)", (value) => {
      return value ? value.size <= 5 * 1024 * 1024 : true;
    })
    .test("fileType", "Only image files are allowed", (value) => {
      return value ? value.type.startsWith("image/") : true;
    }),
});

interface IFormData {
  name: string;
  phoneNumber: string;
  gender: GENDER;
  image?: File | null;
}

export default function ProfilePage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { currentUser, updateUser, isLoading, isUpdatingUser } =
    useUserQueries();
  const [imagePreview, setImagePreview] = useState<string>(
    "/images/addroom.svg"
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<IFormData>({
    resolver: yupResolver(schema as any),
    defaultValues: {
      name: "",
      phoneNumber: "",
      gender: GENDER.MALE,
      // image: null,
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (currentUser) {
      setValue("name", currentUser.name || "");
      setValue("phoneNumber", currentUser.phoneNumber || "");
      setValue("gender", currentUser.gender);
      setImagePreview(currentUser.image || "/images/addroom.svg");
    }
  }, [currentUser, setValue]);

  // ✅ Submit using FormData
  const onSubmit: SubmitHandler<IFormData> = async (data) => {
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("phoneNumber", data.phoneNumber); // if your API accepts it
      formData.append("gender", data.gender);

      if (data.image) {
        formData.append("image", data.image);
      } else {
        if (currentUser?.image?.includes("avatar")) {
          formData.append("image", randomImageSelector(data.gender));
        }
      }
      await updateUser(formData as any);
      toast.success("User updated successfully!");
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Failed to update user");
    }
  };

  // ✅ Handle single image upload and preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setValue("image", file, { shouldValidate: true });

    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const formValues = watch();

  let diffTime: any = currentUser?.subscription?.endDate
    ? new Date(currentUser?.subscription?.endDate).getTime() -
      new Date().getTime()
    : null;

  let remainingTime = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const handleConfirmDelete = () => {};

  useEffect(() => {
    if (isDialogOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isDialogOpen]);

  const GENDER_TYPES = GENDER_TYPE.filter(
    (gender) => gender.value !== GENDER.ANY
  );

  if (isLoading) {
    return <ProfilePageSkeleton />;
  }

  return (
    <>
      <Dialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)}>
        <div className="flex w-full rounded overflow-hidden flex-col h-full justify-between">
          <div className="flex flex-col justify-between gap-2 p-5">
            <h2 className="text-2xl font-normal">Delete Account</h2>
            <p className="text-gray-400 text-xs">
              Deleting your account will remove all your saved listings, chats,
              and preferences. Do you still want to continue?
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

      <div className="px-4 md:px-24 lg:px-48 py-10">
        <form onSubmit={handleSubmit(onSubmit)} className="">
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept="image/*"
              id="user-profile"
              onChange={handleFileChange}
              className="hidden"
            />
            <img
              className="w-20 hover:cursor-pointer h-20 border rounded border-gray-300 object-cover"
              src={imagePreview}
              onClick={() => document.getElementById("user-profile")?.click()}
              alt="user profile"
            />
            <div>
              <p className="font-semibold text-lg">
                {formValues.name || "Your Name"}
              </p>
              <p>
                {formValues.phoneNumber
                  ? `+91 ${formValues.phoneNumber}`
                  : "No Phone Number"}
              </p>
            </div>
          </div>

          <div className="grid mt-10 grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Input
                placeholder="Name"
                label="Name"
                type="text"
                error={errors.name?.message}
                {...register("name")}
              />
            </div>
            <div>
              <Input
                placeholder="Phone Number"
                label="Phone Number"
                type="text"
                disabled
                error={errors.phoneNumber?.message}
                {...register("phoneNumber")}
              />
            </div>
            <div className="md:col-span-1 col-span-2">
              <Radio
                label="Gender"
                options={GENDER_TYPES}
                value={formValues.gender}
                error={errors.gender?.message}
                onChange={(value) =>
                  setValue("gender", value, { shouldValidate: true })
                }
              />
            </div>
            <div className="col-span-2">
              <Button type="submit">
                {isUpdatingUser ? "Updating..." : "Update"}
              </Button>
            </div>
          </div>
        </form>

        {/* <div className="flex items-center gap-16 h-32 bg-yellow-50 mt-10 p-5 px-10 rounded">
          <div>
            <p className="font-semibold text-sm text-gray-400">My Plan</p>
            <p className="text-md">
              {currentUser?.subscription?.planSnapshot?.name}
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm text-gray-400">Expired On</p>
            <p className="text-md">
              {currentUser?.subscription?.planSnapshot?.duration === 0
                ? "Unlimited"
                : `${remainingTime} days`}
            </p>
          </div>
          <div>
            <img src="/assets/flatsharekaro.svg" alt="flat Share Karo" />
          </div>
        </div> */}

        {/* <p className="mt-10 text-xs flex items-center gap-2 text-yellow-600 bg-yellow-50 p-3 rounded">
          <HiOutlineExclamationCircle size={15} />
          If you're no longer interested in using your account, simply click the
          button below to permanently delete it.
        </p> */}

        {/* <div className="mt-10 flex justify-center">
          <Button onClick={() => setIsDialogOpen(true)}>Delete Account</Button>
        </div> */}
      </div>
    </>
  );
}
