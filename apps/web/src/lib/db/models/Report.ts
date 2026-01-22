import mongoose, { Schema, Document } from "mongoose";

export interface IReport extends Document {
  propertyId?: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  reportedUserId?: mongoose.Types.ObjectId;
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema: Schema<IReport> = new Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reportedUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

// Ensure a user can report a property only once
ReportSchema.index(
  { propertyId: 1, userId: 1 },
  { unique: true, partialFilterExpression: { propertyId: { $exists: true } } }
);

// Ensure a user can report another user only once
ReportSchema.index(
  { reportedUserId: 1, userId: 1 },
  {
    unique: true,
    partialFilterExpression: { reportedUserId: { $exists: true } },
  }
);

export default mongoose.models.Report ||
  mongoose.model<IReport>("Report", ReportSchema);
