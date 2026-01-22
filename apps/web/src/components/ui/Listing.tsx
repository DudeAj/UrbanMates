import React from "react";
import { MdOutlineLocalPhone } from "react-icons/md";
import {
  IoChatbubbleEllipsesOutline,
  IoCalendar,
  IoTimeSharp,
  IoTrashOutline,
} from "react-icons/io5";

import { FiEdit3 } from "react-icons/fi";
import { IoHomeOutline } from "react-icons/io5";
import { FaRegHeart, FaHeart } from "react-icons/fa6";
import { CiLocationOn, CiUser } from "react-icons/ci";
import { IProperty } from "@/lib/db/models/Property";
import { GENDER_TYPE, OCCUPANCY_OPTIONS, ROOM_TYPE } from "@/constant";
import toast from "react-hot-toast";
import axios from "axios";
import { usePathname, useRouter } from "next/navigation";
import ListingSkeleton from "../skeleton/ListingSkeleton";
import { usePropertyStore } from "@/store/propertyStore";
import { useUserQueries } from "@/store/userStore";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Button from "./Button";
import { usePostStore } from "@/store/postStore";
import useIsPremiumUser from "@/hooks/useIsPremiumUser";
import { useSettingStore } from "@/store/settingStore";

interface ListingProps {
  property: IProperty;
  hideButton?: boolean;
  setSelectedProperty?: (property: IProperty) => void;
}

const listingAPI = {
  createConversation: async ({
    receiverId,
    propertyId,
  }: {
    receiverId: string;
    propertyId: string;
  }) => {
    const response = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId, propertyId }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to create conversation");
    }
    return response.json();
  },
  toggleLike: async (propertyId: string) => {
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
};

const Listing = ({
  property,
  hideButton,
  setSelectedProperty,
}: ListingProps) => {
  const [liked, setLiked] = React.useState(property?.liked);
  const { currentUser } = useUserQueries();
  const pathname = usePathname();
  const { toggleLoginModal } = useSettingStore();
  const currentPathName = pathname.replace("/", "");
  const {
    setOpenModal,
    setSelectedProperty: setSelectedPropertyStore,
    handleSelect,
  } = usePostStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isPremiumUser = useIsPremiumUser();

  const createConversationMutation = useMutation({
    mutationFn: listingAPI.createConversation,
    onSuccess: () => {
      // toast.success("Conversation started");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to start conversation");
    },
  });

  const toggleLikeMutation = useMutation({
    mutationFn: listingAPI.toggleLike,
    onSuccess: (data) => {
      setLiked(data.liked);
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["property", property._id] });
      queryClient.invalidateQueries({ queryKey: ["savedListings"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update like status");
    },
  });

  const handleHeartClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      toast.error("Please login to like properties");
      return;
    }
    toggleLikeMutation.mutate(property._id);
  };

  const handleListingClick = () => {
    router.push(`/property/${property._id}`);
  };

  const handleChatClick = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!currentUser) {
      toggleLoginModal();
      return;
    }

    // Block only if: not premium AND limit exceeded
    if (!isPremiumUser && currentUser?.messageLimitExceeded) {
      router.push(`/subscription?callbackUrl=${currentPathName}`);
      return;
    }

    // All other cases (premium OR not exceeded)
    try {
      await createConversationMutation.mutateAsync({
        receiverId: property.user._id,
        propertyId: property._id,
      });

      router.push(`/chat?userId=${property.user._id}`);
    } catch (error) {
      console.error("Error starting chat:", error);
    }
  };


  const handleCallClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      toast.error("Please login to view contact details");
      return;
    }
    if (!isPremiumUser) {
      toast.error("Upgrade to a premium plan to view contact details");
      return;
    }
    window.location.href = `tel:${property.user.phoneNumber}`;
  };

  const formatter = new Intl.DateTimeFormat("en-US", { weekday: "long" });
  const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "short" });

  const date = new Date(property.createdAt);

  const formattedDate = `${formatter.format(
    date
  )}, ${date.getDate()} ${monthFormatter.format(date)}`;

  const addZero = (num: number) => (num < 10 ? `0${num}` : num);

  const hours24 = date.getHours();
  const hours12 = hours24 % 12 || 12; // Convert to 12-hour format
  const minutes = addZero(date.getMinutes());
  const ampm = hours24 >= 12 ? "PM" : "AM";

  const formattedTime = `${addZero(hours12)}:${minutes} ${ampm}`;

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenModal(true);
    setSelectedPropertyStore(property);
    handleSelect({
      componentKey:
        property?.roomType === ROOM_TYPE.ROOMMATE ? "AddRoomForm" : "AddFlat",
    });
  };

  return (
    <div
      onClick={handleListingClick}
      className="w-full transition-all duration-200 hover:cursor-pointer hover:shadow-[0px_4px_40px_0px_#D9D9D9] shadow-[0px_4px_25px_0px_#D9D9D9] p-2.5 rounded-md"
    >
      <div className="flex mb-3 w-full">
        <div className="w-32 rounded overflow-hidden">
          <img
            className="object-cover h-full w-full aspect-square"
            src={
              property?.roomType === ROOM_TYPE.ROOM
                ? property?.user?.image || "/images/default-user-profile.avif"
                : property?.images?.[0]
            }
          />
        </div>
        <div className="pl-3 w-full">
          <div className="flex w-full justify-between items-center">
            <p className="text-black font-semibold">{property?.user?.name}</p>
            {!hideButton && (
              <div className="flex gap-2 items-center">
                <span
                  className="p-1.5 hover:cursor-pointer z-30 rounded-full border-[#E8E6F9]"
                  onClick={handleHeartClick}
                >
                  {liked ? (
                    <FaHeart color="#7E59EF" />
                  ) : (
                    <FaRegHeart color="#9CA3AF" />
                  )}
                </span>
                {/* <span className="text-xs w-[5.2rem] text-green-600 bg-green-100 font-semibold px-2 py-1 rounded-full">
                  80% Match
                </span> */}
              </div>
            )}


          </div>
          <div className="flex w-full text-gray-400 gap-1 mt-2 items-center">
            {/* <CiLocationOn size={16} /> */}
            <p className="text-xs">{property?.location}</p>
          </div>
          <div className="flex w-full justify-between items-center">
            <p className="text-[#7065F0] font-semibold text-sm mt-1">
              ₹ {property?.rent}{" "}
              <span className="text-xs text-gray-400 font-normal">/ month</span>
            </p>
          </div>
          <div className="flex gap-10 font-light mt-1 text-gray-400 items-center">
            <p className="flex items-center gap-1 text-xs">
              <CiUser size={13} /> Looking for{" "}
              {GENDER_TYPE.find((item) => item.value == property.gender)?.label}
            </p>
            <p className=" text-xs">1.3 Km from search location</p>
          </div>
        </div>
      </div>
      <div className=" border-[#CFCFCF] border-t pt-3">
        <div className="flex gap-2 text-xs bg-gray-100 p-2 rounded-md justify-between">
          <p>Post Details</p>
          <div className="flex gap-4 items-center pr-5">
            <div className="flex gap-1 items-center">
              <IoCalendar size={16} color="#7065F0" />
              <span className="text-xs"> {formattedDate}</span>
            </div>
            <div className="flex gap-1 items-center">
              <IoTimeSharp size={16} color="#7065F0" />
              <span className="text-xs"> {formattedTime}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center w-full justify-between pt-3">
        <div className="w-1/3 md:w-1/2 flex items-center gap-2">
          <Button className="w-full text-xs p-2" onClick={handleListingClick}>
            View Details
          </Button>
        </div>

        {!hideButton ? (
          <div className="flex gap-3">
            <button
              onClick={handleChatClick}
              className="rounded-sm flex hover:cursor-pointer hover:shadow-md items-center font-normal gap-1 text-xs text-[#7065F0] px-4 p-2 border border-[#7065F0]"
            >
              <IoChatbubbleEllipsesOutline size={16} color="##7065F0" /> Message
            </button>
            {property?.user?.phoneNumber && (
              <button
                onClick={handleCallClick}
                className="rounded-sm hover:cursor-pointer hover:shadow-md flex items-center font-normal gap-1 text-xs p-2 px-4 border border-green-600 text-green-600"
              >
                <MdOutlineLocalPhone size={16} /> Call
              </button>
            )}
          </div>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedProperty && setSelectedProperty(property);
              }}
              className="rounded-sm flex hover:cursor-pointer hover:shadow-md items-center font-normal gap-1 text-xs text-[#d03711] px-4 p-2 border border-[#d03711]"
            >
              <IoTrashOutline size={16} color="#d03711" /> Delete
            </button>
            <button
              onClick={handleEditClick}
              className="rounded-sm hover:cursor-pointer hover:shadow-md flex items-center font-normal gap-1 text-xs p-2 px-4 border border-green-600 text-green-600"
            >
              <FiEdit3 size={16} /> Edit
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Listing;
