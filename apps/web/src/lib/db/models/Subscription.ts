// models/Subscription.js

import mongoose, { Document, Schema } from "mongoose";

export interface ISubscription extends Document {
  name: string;
  price: number;
  duration: number;
  color: string;
  bgImage: string;
  features: string[];
  message: string;
  isActive: boolean;
}

const SubscriptionSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    duration: {
      type: Number,
      required: true,
    },
    color: {
      type: String,
      required: true,
    },
    bgImage: {
      type: String,
      required: true,
    },
    features: {
      type: [String],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Subscription =
  mongoose?.models?.Subscription ||
  mongoose.model<ISubscription>("Subscription", SubscriptionSchema);
