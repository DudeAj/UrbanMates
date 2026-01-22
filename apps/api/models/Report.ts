import mongoose, { Schema, Document, Types } from "mongoose";
import { REPORT_TARGET_TYPE } from "../types/enums";

/* ===================== REPORT ===================== */

interface IModerationAction {
  action: string;
  adminId?: Types.ObjectId;
  notes?: string;
  createdAt: Date;
}

export interface IReport extends Document {
  reporterId: Types.ObjectId;
  targetType: REPORT_TARGET_TYPE;
  targetId: Types.ObjectId;
  reason: string;
  actions: IModerationAction[];
}

const ModerationActionSchema = new Schema<IModerationAction>(
  {
    action: String,
    adminId: { type: Schema.Types.ObjectId, ref: "User" },
    notes: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const ReportSchema = new Schema<IReport>(
  {
    reporterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    targetType: { type: String, enum: REPORT_TARGET_TYPE, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    reason: String,
    actions: [ModerationActionSchema],
  },
  { timestamps: true },
);

export const ReportModel = mongoose.model<IReport>("Report", ReportSchema);
