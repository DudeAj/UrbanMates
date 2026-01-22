import mongoose, { Schema, Document, Types } from "mongoose";

export interface ILike extends Document {
  userId: Types.ObjectId;
  propertyId: Types.ObjectId;
}

const LikeSchema = new Schema<ILike>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
  },
  { timestamps: true },
);

LikeSchema.index({ userId: 1, propertyId: 1 }, { unique: true });

export const LikeModel = mongoose.model<ILike>("Like", LikeSchema);
