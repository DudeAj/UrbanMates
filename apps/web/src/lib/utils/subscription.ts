// src/lib/utils/subscription.ts
import { UserSubscription } from "@/lib/db/models/UserSubscription";
import User from "@/lib/db/models/User";
import { SUBSCRIPTION_TYPES } from "@/constant";

export async function checkSubscription(userId: string): Promise<boolean> {
  // Find user's subscription
  const subscription = await UserSubscription.findOne({
    userId,
    isActive: true,
    endDate: { $gt: new Date() },
  }).populate("planId");

  if (subscription.planId.name == SUBSCRIPTION_TYPES.FREE) {
    return false;
  }
  if (!subscription) {
    // Update user's subscription status
    await User.findByIdAndUpdate(userId, {
      "subscription.isActive": false,
    });

    return false;
  }

  // Check if subscription is about to expire and update user state if needed
  const user = await User.findById(userId);

  //@ts-ignore
  if (user && !user?.subscription?.isActive) {
    await User.findByIdAndUpdate(userId, {
      "subscription.isActive": true,
      "subscription.expiresAt": subscription.endDate,
      "subscription.plan": subscription.plan,
    });
  }

  return true;
}
