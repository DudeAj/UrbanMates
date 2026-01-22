// src/lib/db/models/User.ts
import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcryptjs";
import { GENDER } from "@/constant";
import crypto from "crypto";

const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;
const OTP_BLOCK_DURATION = 15 * 60 * 1000; // 15 minutes

export interface IUser extends Document {
  name?: string;
  gender: string;
  phoneNumber: string;
  isVerified: boolean;
  otp?: string;
  otpExpires?: Date;
  otpAttempts: number;
  otpBlockedUntil?: Date;
  lastOtpRequest?: Date;
  image?: string;
  generateOTP(): Promise<string>;
  verifyOTP(candidateOTP: string): Promise<boolean>;
  isOtpBlocked(): boolean;
  preferences: string[];
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, trim: true },
    gender: { type: String, default: GENDER.MALE },
    phoneNumber: {
      type: String,
      trim: true,
      required: true,
      unique: true,
      validate: {
        validator: function (v: string) {
          return /^[0-9]{10,15}$/.test(v);
        },
        message: "Please provide a valid phone number",
      },
    },
    isVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpires: { type: Date },
    otpAttempts: { type: Number, default: 0 },
    otpBlockedUntil: { type: Date },
    lastOtpRequest: { type: Date },
    image: { type: String },
    preferences: [{ type: String }],
  },
  { timestamps: true }
);

// Generate OTP
userSchema.methods.generateOTP = async function (): Promise<string> {
  // const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otp = crypto.randomInt(100000, 999999).toString();
  this.otp = await bcrypt.hash(otp, 10);
  this.otpExpires = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  this.otpAttempts = 0;
  this.lastOtpRequest = new Date();
  await this.save();
  return otp;
};

// Verify OTP
userSchema.methods.verifyOTP = async function (
  candidateOTP: string
): Promise<boolean> {
  if (this.isOtpBlocked()) {
    throw new Error("Too many failed attempts. Please try again later.");
  }

  const isMatch = await bcrypt.compare(candidateOTP, this.otp || "");

  if (!isMatch) {
    this.otpAttempts += 1;
    if (this.otpAttempts >= MAX_OTP_ATTEMPTS) {
      this.otpBlockedUntil = new Date(Date.now() + OTP_BLOCK_DURATION);
    }
    await this.save();
    return false;
  }

  // Reset OTP attempts on successful verification
  if (this.otpAttempts > 0) {
    this.otpAttempts = 0;
    this.otpBlockedUntil = undefined;
    await this.save();
  }

  return true;
};

// Check if OTP is blocked
userSchema.methods.isOtpBlocked = function (): boolean {
  return this.otpBlockedUntil && this.otpBlockedUntil > new Date();
};

// Create and export the model
const User = mongoose.models.User || mongoose.model<IUser>("User", userSchema);

export default User;
