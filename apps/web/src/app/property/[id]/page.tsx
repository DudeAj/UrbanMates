// src/app/property/[id]/page.tsx
"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import BasicDetails from "./BasicDetails";
import { IoCallOutline, IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { useUserQueries } from "@/store/userStore";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ISubscription } from "@/lib/db/models/Subscription";
import Script from "next/script";
import { useProperty } from "@/store/propertyStore";
import toast from "react-hot-toast";
import SubscriptionCard from "./SubscriptionCard";
import UserCard from "./UserCard";
import { BsArrowLeft } from "react-icons/bs";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function FlatDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { currentUser } = useUserQueries();
  const propertyId = params?.id as string;

  // Fetch property details
  const {
    data: currentProperty,
    isLoading: isLoadingProperty,
    error: propertyError,
  } = useProperty(propertyId);

  if (isLoadingProperty) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading property details...
      </div>
    );
  }

  if (propertyError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Error loading property: {propertyError.message}
      </div>
    );
  }

  if (!currentProperty) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Property not found
      </div>
    );
  }

  const handleBack = () => {
    router.back();
  };
  return (
    <div className="min-h-screen bg-white relative">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <p
        onClick={handleBack}
        className="flex hover:font-semibold md:hidden text-md cursor-pointer md:text-lg px-4 md:px-48 bg-none text-[#232957] text-left gap-2 items-center"
      >
        <BsArrowLeft className="font-bold" size={20} /> Details
      </p>
      <main className="max-w-7xl grid grid-cols-4 gap-10 mx-auto px-4 lg:px-8 py-4 lg:py-8">
        <div className="col-span-4 lg:col-span-1 order-2 md:order-1 left-0 sticky lg:static bottom-0">
          <UserCard currentProperty={currentProperty} />
          {/* <SubscriptionCard /> */}
        </div>
        <BasicDetails />
      </main>
    </div>
  );
}
