// src/lib/models/Flat.ts
import mongoose, { Document, Schema } from "mongoose";

export interface ILike extends Document {
  propertyId: Schema.Types.ObjectId;
  userId: Schema.Types.ObjectId; // owner ID
}

const LikeSchema = new Schema<ILike>({
  propertyId: {
    type: Schema.Types.ObjectId,
    ref: "Property",
    required: [true, "Please provide a description"],
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Please provide the owner ID"],
  },
});

// // Add index for location-based queries
// FlatSchema.index({ location: "text" });
LikeSchema.index({ userId: 1, propertyId: 1 }, { unique: true });

export const Like =
  mongoose.models.Like || mongoose.model<ILike>("Like", LikeSchema);
