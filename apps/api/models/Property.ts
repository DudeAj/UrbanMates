import mongoose, { Schema, Document, Types } from "mongoose";
/* ===================== PROPERTY ===================== */

interface ILocation {
  type: "Point";
  coordinates: [number, number];
  address: string;
}

export interface IProperty extends Document {
  title: string;
  description?: string;
  rent: number;
  location: ILocation;
  ownerId: Types.ObjectId;
  amenities: string[];
  highlights: string[];
  images: { url: string; createdAt: Date }[];
  createdAt: Date;
  updatedAt: Date;
}

const PropertySchema = new Schema<IProperty>(
  {
    title: { type: String, required: true },
    description: String,
    rent: { type: Number, required: true },
    location: {
      type: {
        type: String,
        default: "Point",
        enum: ["Point"],
        required: true,
      },
      coordinates: { type: [Number], required: true },
      address: String,
    },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amenities: [{ type: String }],
    highlights: [{ type: String }],
    images: [{ url: String, createdAt: { type: Date, default: Date.now } }],
  },
  { timestamps: true },
);

PropertySchema.index({ location: "2dsphere" });

export const PropertyModel = mongoose.model<IProperty>(
  "Property",
  PropertySchema,
);
