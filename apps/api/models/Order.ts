import mongoose, { Schema, Document, Types } from "mongoose";
import { ORDER_STATUS } from "../types/enums";

/* ===================== ORDER ===================== */
export interface IOrder extends Document {
  userId: Types.ObjectId;
  planId: Types.ObjectId;
  amount: number;
  status: ORDER_STATUS;
  transactionId?: string;
}

const OrderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    planId: { type: Schema.Types.ObjectId, ref: "Plan", required: true },
    amount: Number,
    status: {
      type: String,
      enum: ORDER_STATUS,
      default: ORDER_STATUS.PENDING,
    },
    transactionId: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const OrderModel = mongoose.model<IOrder>("Order", OrderSchema);
