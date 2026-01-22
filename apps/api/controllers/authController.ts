import User from "../models/User";
import { callFast2SMS, randomImageSelector } from "../utils/helpers";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/AppError";
import { isValidPhoneNumber } from "@packages/helpers";
import { UserSubscription } from "../models/UserSubscription";
import jwt from "jsonwebtoken";
import type { JWTPayload } from "../global";

export const generateOtp = catchAsync(async (req, res, next) => {
  const phoneNumber = req.body.phoneNumber?.trim();
  console.log(phoneNumber);

  // Input validation
  if (!phoneNumber) {
    return next(new AppError("Phone number is required", 400));
  }

  if (!isValidPhoneNumber(phoneNumber)) {
    return next(
      new AppError("Please provide a valid 10-15 digit phone number", 400),
    );
  }

  // Find or create user
  const existingUser = await User.findOne({
    phoneNumber,
  }).select("+otpAttempts +otpBlockedUntil +lastOtpRequest");

  let user = existingUser;
  const now = new Date();

  // Check if user is blocked from requesting OTP
  if (user?.otpBlockedUntil && user.otpBlockedUntil > now) {
    const remainingTime = Math.ceil(
      (user.otpBlockedUntil.getTime() - now.getTime()) / 1000 / 60,
    );
    return next(
      new AppError(
        `Too many OTP attempts. Please try again in ${remainingTime} minutes.`,
        429,
      ),
    );
  }

  // Create new user if doesn't exist
  if (!user) {
    user = new User({
      phoneNumber,
      name: `user-${Date.now()}`,
      isVerified: false,
      lastOtpRequest: now,
      otpAttempts: 0,
      otpBlockedUntil: null,
      image: randomImageSelector(),
    });
    await user.save();
  }

  // Generate and send OTP
  const otp = await user.generateOTP();
  user.lastOtpRequest = now;
  await user.save();

  // Log OTP in development (remove in production)
  if (process.env.NODE_ENV === "development") {
    console.log(`OTP for ${phoneNumber}: ${otp}`);
  }

  // Send OTP via Fast2SMS
  try {
    const response = await fetch(callFast2SMS(phoneNumber, otp));

    if (!response.ok) {
      throw new Error("Failed to send OTP via SMS");
    }
  } catch (error) {
    console.error("Error sending OTP:", error);
    // Don't fail the request if SMS fails, just log it
    // In production, you might want to handle this differently
  }

  res.status(200).json({
    success: true,
    message: "OTP sent successfully",
    isNewUser: !existingUser,
    // Include OTP in development for testing
    ...(process.env.NODE_ENV === "development" && { otp }),
  });
});

export const verifyOtp = catchAsync(async (req, res, _next) => {
  const { phoneNumber, otp } = req.body;
  if (!phoneNumber || !otp) {
    return _next(new AppError("Phone number and OTP are required", 400));
  }

  const user = await User.findOne({ phoneNumber: phoneNumber.trim() });
  if (!user) return _next(new AppError("User not found", 404));
  if (await user.verifyOTP(otp)) {
    user.isVerified = true;
    await user.save();
  }
  const userSubscription = await UserSubscription.findOne({
    userId: user.id,
    isActive: true,
  });

  const token = jwt.sign(
    {
      _id: user._id,
      phoneNumber: user.phoneNumber,
    },
    process.env.JWT_SECRET!,
    { expiresIn: (process.env.JWT_EXPIRES_IN || "30d") as any },
  );
  res.status(200).json({
    status: "success",
    token,
    data: {
      user,
    },
  });
});

export const protect = catchAsync(async (req, res, next) => {
  // 1) Getting token and check of it's there
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return next(
      new AppError("You are not logged in! Please log in to get access.", 401),
    );
  }

  // 2) Verification token
  const decoded = await new Promise<JWTPayload>((resolve, reject) => {
    jwt.verify(token, process.env.JWT_SECRET!, (err: any, decoded: any) => {
      if (err) return reject(err);
      resolve(decoded as JWTPayload);
    });
  });

  // 3) Check if user still exists
  const currentUser = await User.findById(decoded?._id);
  if (!currentUser) {
    return next(
      new AppError(
        "The user belonging to this token does no longer exist.",
        401,
      ),
    );
  }

  // GRANT ACCESS TO PROTECTED ROUTE
  req.user = currentUser;
  res.locals.user = currentUser;
  next();
});

export default {
  generateOtp,
  verifyOtp,
  protect,
};
