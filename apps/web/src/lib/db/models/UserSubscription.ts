import mongoose, { Schema, Document } from "mongoose";

export interface IUserSubscription extends Document {
  userId: Schema.Types.ObjectId;
  planId: Schema.Types.ObjectId;
  startDate: Date;
  endDate: Date | null;
  paymentId: string;
  isActive: boolean;
  autoRenew: boolean;
  planSnapshot: {
    name: string;
    price: number;
    duration: number;
    features: string[];
  };
}

const UserSubscriptionSchema = new Schema<IUserSubscription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    planId: { type: Schema.Types.ObjectId, ref: "Subscription", required: true },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, default: null },
    paymentId: { type: String, required: true, unique: true },
    isActive: { type: Boolean, default: true },
    autoRenew: { type: Boolean, default: false },
    planSnapshot: {
      name: String,
      price: Number,
      duration: Number,
      features: [String],
    },
  },
  { timestamps: true }
);

export const UserSubscription =
  mongoose.models.UserSubscription ||
  mongoose.model<IUserSubscription>("UserSubscription", UserSubscriptionSchema);
