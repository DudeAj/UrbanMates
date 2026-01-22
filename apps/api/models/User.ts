import mongoose, { Schema, Document } from "mongoose";
import { GENDER_TYPE, STATUS_TYPE } from "../types/enums";

/* ===================== USER ===================== */

export interface IUser extends Document {
  name: string;
  gender?: GENDER_TYPE;
  phoneNumber: string;
  phoneVerified: boolean;
  userVerified: boolean;
  otpHash?: string;
  otpExpiresAt?: Date;
  avatar?: string;
  status: STATUS_TYPE;
  preferences: string[];
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    gender: { type: String, enum: GENDER_TYPE, default: GENDER_TYPE.OTHER },
    phoneNumber: { type: String, required: true, unique: true, index: true },
    phoneVerified: { type: Boolean, default: false },
    userVerified: { type: Boolean, default: false },
    otpHash: String,
    otpExpiresAt: Date,
    avatar: String,
    status: {
      type: String,
      enum: STATUS_TYPE,
      default: STATUS_TYPE.ACTIVE,
    },
    preferences: [{ type: String }],
  },
  { timestamps: true },
);

export const UserModel = mongoose.model<IUser>("User", UserSchema);
