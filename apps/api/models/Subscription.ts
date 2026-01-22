import mongoose, { Schema, Document, Types } from "mongoose";
import { PAYMENT_METHOD, SUBSCRIPTION_STATUS } from "../types/enums";

/* ===================== SUBSCRIPTION ===================== */
export interface ISubscription extends Document {
  userId: Types.ObjectId;
  planId: Types.ObjectId;
  orderId: Types.ObjectId;
  startsAt: Date;
  endsAt: Date;
  status: SUBSCRIPTION_STATUS;
  paymentMethod: PAYMENT_METHOD;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    planId: { type: Schema.Types.ObjectId, ref: "Plan", required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    startsAt: Date,
    endsAt: Date,
    status: {
      type: String,
      enum: SUBSCRIPTION_STATUS,
      default: SUBSCRIPTION_STATUS.ACTIVE,
    },
    paymentMethod: { type: String, enum: PAYMENT_METHOD },
  },
  { timestamps: true },
);

export const SubscriptionModel = mongoose.model<ISubscription>(
  "Subscription",
  SubscriptionSchema,
);
