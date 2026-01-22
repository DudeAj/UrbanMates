"use client";
import Button from "@/components/ui/Button";
import React, { useEffect, useState } from "react";
import { IoCheckmarkCircle } from "react-icons/io5";
import { HiOutlineExclamationCircle } from "react-icons/hi";
import axios from "axios";
import Script from "next/script";
import { useUserQueries } from "@/store/userStore";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import useIsPremiumUser from "@/hooks/useIsPremiumUser";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface ISubscriptionProps {
  _id: string;
  name: string;
  price: number;
  duration: number;
  color: string;
  bgImage: string;
  features: string[];
  message: string;
  buttonText: string;
  bottomText: string;
}

const Subscription = () => {
  const [data, setData] = useState<ISubscriptionProps[]>([]);
  const { currentUser, refetchUser } = useUserQueries();
  const searchParams = useSearchParams();
  const router = useRouter();
  const isPremiumUser = useIsPremiumUser();
  const handleSubscription = async (item: ISubscriptionProps) => {
    try {
      const razor_pay_response = await axios.post("/api/create-order", {
        subscriptionId: item._id,
      });
      const user = currentUser;
      const razorPayRes = razor_pay_response.data;
      const options = {
        key: process.env.NEXT_PUBLIC_RAZOR_PAY_KEY_ID,
        amount: razorPayRes.amount,
        currency: "INR",
        name: item.name,
        description: "Subscription",
        order_id: razorPayRes.orderId,
        handler: async function (response: any) {
          try {
            const subscriptionResponse = await axios.post("/api/subscription", {
              ...response,
              userId: user?._id,
              planId: item._id,
            });
            const verifyData = await subscriptionResponse.data;
            if (verifyData.success) {
              toast.success("Subscription Activated!");
              await refetchUser();
              const callbackUrl = searchParams.get("callbackUrl");
              callbackUrl && router.push("/" + callbackUrl);
            } else {
              toast.error("Payment Failed");
            }
          } catch (error) {
            console.error("Error processing subscription:", error);
            toast.error("Failed to process subscription");
          }
        },
        prefill: {
          name: user?.name,
          email: "testUserEmail@gmail.com",
          contact: user?.phoneNumber,
        },
        theme: {
          color: item.color,
        },
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.open();
    } catch (error) {
      console.error("Error fetching data:", error);
      // toast.error("Something went wrong");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get("/api/subscription");
        const data = response.data.data;
        setData(data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <div className="flex justify-center items-center w-full bg-gradient-to-r from-[#4F2FB1] to-[#967BEA] h-[180px]">
        <div className="w-[90%] lg:w-[80%] py-4 px-10 border-l-2 border-white">
          <h2 className="text-2xl font-semibold text-white">
            Choose Your Subscription
          </h2>
          <p className="text-sm text-white mt-3">
            Easily find the ideal room or roommate. Share your requirements and
            get matched instantly.
          </p>
        </div>
      </div>
      <div className="flex justify-center">
        <div className="w-[90%] lg:w-[60%] my-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          {data
            .filter((item) => item.name !== "Free")
            .map((item, index) => {
              return (
                <div
                  key={index}
                  className="border flex flex-col justify-between border-gray-300 rounded shadow-md w-full p-5"
                >
                  <div>
                    <div className="relative h-22 text-white flex flex-col items-center justify-center w-full rounded">
                      <p className="text-center">{item.name}</p>
                      <p className="text-center text-3xl font-bold">
                        {item.price == 0 ? "Free" : "₹" + item.price} /{" "}
                        <span className="text-sm font-normal">
                          {item.duration == 0
                            ? "Unlimited"
                            : item.duration + " Days"}
                        </span>
                      </p>
                      <img
                        src={"/images/" + item.bgImage}
                        className="absolute z-[-1] bottom-0 top-0 left-0"
                      />
                    </div>
                    <div className="my-10">
                      {item.features.map((feature, index) => {
                        return (
                          <p
                            key={index}
                            className="text-sm flex items-center gap-2"
                          >
                            <IoCheckmarkCircle color={item.color} />
                            {feature}
                          </p>
                        );
                      })}
                    </div>
                    <div
                      style={{
                        color: item.color,
                        backgroundColor: item.color + "30",
                      }}
                      className={`text-sm mb-20 font-light p-2 rounded flex gap-2`}
                    >
                      <HiOutlineExclamationCircle
                        size={20}
                        color={item.color}
                      />
                      <p>{item.message}</p>
                    </div>
                  </div>
                  <div className="w-full justify-center items-center flex flex-col">
                    <Button
                      bgColor={item.color}
                      className="w-1/2"
                      disabled={isPremiumUser}
                      onClick={() => handleSubscription(item)}
                    >
                      {isPremiumUser ? "Already Subscribed" : "Buy Now"}
                    </Button>

                    <p className="text-gray-400 text-sm mt-1 underline text-center">
                      Refund Policy
                    </p>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default Subscription;
