// src/lib/db/models/Property.ts
import { FURNISHED, PROPERTY_STATUS } from "@/constant";
import { User } from "@/lib/types/user";
import mongoose, { Document, ObjectId, Schema } from "mongoose";

//@ts-ignore
export interface IProperty extends Document {
  description: string;
  mobileVisible: boolean;
  gender: string;
  highlights: string[];
  occupancy: string;
  rent: number;
  amenities: string[];
  furnished: string;
  images?: string[]; // Will store URLs after file upload
  location: string;
  createdAt: Date;
  updatedAt: Date;
  liked?: boolean;
  user: User;
  isActive: boolean;
  teamInterest?: boolean;
  pgInterest?: boolean;
  roomType: string;
  status: PROPERTY_STATUS;
  _id: string;
}

const PropertySchema = new Schema<IProperty>(
  {
    description: {
      type: String,
      required: [true, "Please provide a description"],
      trim: true,
    },
    mobileVisible: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      default: PROPERTY_STATUS.ACTIVE,
      enum: PROPERTY_STATUS,
      required: [true, "Please specify status"],
    },
    furnished: {
      type: String,
      default: FURNISHED.UNFURNISHED,
      enum: [FURNISHED.FURNISHED, FURNISHED.SEMI, FURNISHED.UNFURNISHED],
      required: [true, "Please specify furnished type"],
    },
    gender: {
      type: String,
      enum: ["MALE", "FEMALE", "ANY"], // Assuming 1: Male, 2: Female, 3: Other
      required: [true, "Please specify gender preference"],
    },
    highlights: [
      {
        type: String,
        trim: true,
      },
    ],
    occupancy: {
      type: String,
      required: [true, "Please specify occupancy type"],
    },
    rent: {
      type: Number,
      required: [true, "Please provide the rent amount"],
      min: [0, "Rent cannot be negative"],
    },
    amenities: [
      {
        type: String,
        trim: true,
      },
    ],
    images: [
      {
        type: String, // Will store URLs to the uploaded images
      },
    ],
    location: {
      type: String,
      required: [true, "Please provide a location"],
      trim: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    teamInterest: {
      type: Boolean,
      default: false,
    },
    pgInterest: {
      type: Boolean,
      default: false,
    },
    roomType: {
      type: String,
      required: [true, "Please specify room type"],
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// Add text index for search functionality
PropertySchema.index({
  location: "text",
  description: "text",
  highlights: "text",
});

// Add compound indexes for frequently queried fields
PropertySchema.index({ user: 1, isActive: 1 }); // For user's active properties
PropertySchema.index({ isActive: 1, createdAt: -1 }); // For listing properties by date
PropertySchema.index({ gender: 1, roomType: 1, isActive: 1 }); // For filtered searches
PropertySchema.index({ rent: 1, isActive: 1 }); // For rent-based filtering
PropertySchema.index({ location: 1, isActive: 1 }); // For location-based searches

// Create the model or return existing one if already defined
const Property =
  mongoose.models.Property ||
  mongoose.model<IProperty>("Property", PropertySchema);

export default Property;
