import mongoose, { Schema, Document } from "mongoose";

export interface IPaymentOrder extends Document {
  userId: Schema.Types.ObjectId;
  planId: Schema.Types.ObjectId;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  status: "created" | "paid" | "failed";
}

const PaymentOrderSchema = new Schema<IPaymentOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    planId: {
      type: Schema.Types.ObjectId,
      ref: "Subscription",
      required: true,
    },
    razorpayOrderId: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["created", "paid", "failed"],
      default: "created",
    },
  },
  { timestamps: true }
);

export const PaymentOrder =
  mongoose.models.PaymentOrder ||
  mongoose.model<IPaymentOrder>("PaymentOrder", PaymentOrderSchema);
