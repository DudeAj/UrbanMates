import mongoose, { Schema, Document, Types } from "mongoose";

/* ===================== PLAN ===================== */
export interface IPlan extends Document {
  title: string;
  amount: number;
  currency: string;
  durationInDays: number;
  features: string[];
  isDeleted: boolean;
}

const PlanSchema = new Schema<IPlan>(
  {
    title: String,
    amount: Number,
    currency: { type: String, default: "INR" },
    durationInDays: Number,
    features: [{ type: String }],
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const PlanModel = mongoose.model<IPlan>("Plan", PlanSchema);
