import { ISubscription } from "@/lib/db/models/Subscription";
import { useUserQueries } from "@/store/userStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import useIsPremiumUser from "@/hooks/useIsPremiumUser";
import { useSettingStore } from "@/store/settingStore";
import axios from "axios";

interface SubscriptionCardProps {}

const subscriptionAPI = {
  fetchSubscriptions: async () => {
    const response = await axios.get("/api/subscription");
    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to fetch subscriptions");
    }
    return response.data;
  },
  createOrder: async (subscription: ISubscription) => {
    const response = await axios.post(
      "/api/create-order",
      { subscriptionId: subscription._id },
      { headers: { "Content-Type": "application/json" } }
    );
    if (response.status !== 200) {
      throw new Error(response.data.message || "Failed to create order");
    }
    return response.data;
  },
  updateSubscription: async (data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    userId: string;
    planId: string;
  }) => {
    const response = await axios.post(
      "/api/subscription",
      data,
      { headers: { "Content-Type": "application/json" } }
    );
    if (response.status !== 200) {
      throw new Error(response.data.message || "Failed to update subscription");
    }
    return response.data;
  },
};

const SubscriptionCard: React.FC<SubscriptionCardProps> = () => {
  const { currentUser, refetchUser } = useUserQueries();
  const isPremiumUser = useIsPremiumUser();
  const { toggleLoginModal } = useSettingStore();
  const queryClient = useQueryClient();

  // Fetch subscriptions
  const {
    data: subscriptionData,
    isLoading: isLoadingSubscriptions,
    error: subscriptionError,
  } = useQuery({
    queryKey: ["subscriptions"],
    queryFn: subscriptionAPI.fetchSubscriptions,
    select: (data) => {
      return data.data.filter((item: ISubscription) => item.name !== "Free");
    },
  });

  // Update subscription mutation
  const updateSubscriptionMutation = useMutation({
    mutationFn: subscriptionAPI.updateSubscription,
    onSuccess: async () => {
      await refetchUser();
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      toast.success("Subscription updated successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update subscription");
    },
  });

  // Create order mutation
  const createOrderMutation = useMutation({
    mutationFn: subscriptionAPI.createOrder,
    onSuccess: (data) => {
      // console.log("data->createOrder", data);
      const options = {
        key: process.env.NEXT_PUBLIC_RAZOR_PAY_KEY_ID,
        amount: data.amount,
        currency: "INR",
        name: data.subscription.name,
        description: "Subscription",
        order_id: data.orderId,
        handler: async function (response: any) {
          try {
            await updateSubscriptionMutation.mutateAsync({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              userId: currentUser?._id!,
              planId: data.subscription.id,
            });
          } catch (error) {
            toast.error("Payment Failed");
          }
        },
        prefill: {
          name: currentUser?.name || "",
          //@ts-ignore
          email: currentUser?.email || "testUserEmail@gmail.com",
          contact: currentUser?.phoneNumber || "",
        },
        theme: {
          color: data?.color || "#3399cc",
        },
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.open();
    },
    onError: (error: Error) => {
      console.error("Error creating order:", error);
      toast.error(error.message || "Failed to create order");
    },
  });

  const handleSubscription = (subscription: ISubscription) => {
    if (!currentUser) {
      toggleLoginModal();
      return;
    }
    createOrderMutation.mutate(subscription);
  };

  return (
    <div
      style={{
        boxShadow:
          "rgba(60, 64, 67, 0.3) 0px 1px 2px 0px, rgba(60, 64, 67, 0.15) 0px 1px 3px 1px",
      }}
      className="mt-10 hidden lg:block p-5 rounded border-gray-300"
    >
      <p className="text-center font-semibold text-md">
        {isPremiumUser
          ? `You are a ${currentUser?.subscription?.planSnapshot?.name} User`
          : "Be A Premium User"}
      </p>
      {isPremiumUser ? (
        <p className="text-center text-xs text-gray-500 my-2">
          To communicate with users you have to chat or message them.
        </p>
      ) : (
        <p className="text-center text-xs text-gray-500 my-2">
          To communicate with users you have to be a premium user.
        </p>
      )}

      {!isPremiumUser && (
        <div className="flex gap-2.5 my-5 flex-col items-center justify-center">
          {isLoadingSubscriptions ? (
            <div>Loading subscription plans...</div>
          ) : subscriptionError ? (
            <div>Error loading subscriptions</div>
          ) : (
            subscriptionData?.map((item: ISubscription) => (
              <div
                key={item._id as string}
                onClick={() => handleSubscription(item)}
                className="relative hover:cursor-pointer py-2 h-full overflow-hidden text-white flex flex-col items-center justify-center w-full rounded"
              >
                <img
                  src={"/images/" + item.bgImage}
                  className="absolute z-0 h-full w-full bottom-0 top-0 object-cover left-0"
                  alt={item.name}
                />
                <p className="text-center z-10">{item.name}</p>
                <p className="text-center z-10 text-xl font-bold">
                  {item.price === 0 ? "Free" : "₹" + item.price}{" "}
                  <span className="text-sm z-10 font-normal">
                    / {item.duration === 0 ? "Unlimited" : item.duration + " Days"}
                  </span>
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SubscriptionCard;
