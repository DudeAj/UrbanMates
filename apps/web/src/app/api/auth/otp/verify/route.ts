// src/app/api/auth/otp/verify/route.ts
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import User from "@/lib/db/models/User";
import { connectDB } from "@/lib/db/connection";
import { UserSubscription } from "@/lib/db/models/UserSubscription";
import { Subscription } from "@/lib/db/models/Subscription";
import Property from "@/lib/db/models/Property";
import uuid4 from "uuid4";
import { SUBSCRIPTION_TYPES } from "@/constant";
import Message, { MessageStatus } from "@/lib/db/models/Message";

const JWT_SECRET = process.env.JWT_SECRET || "";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

/**
 * @swagger
 * /api/auth/otp/verify:
 *   post:
 *     summary: Verify OTP
 *     description: Verify the provided OTP for login/authentication.
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - otp
 *             properties:
 *               email:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *               otp:
 *                 type: string
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *       400:
 *         description: Invalid OTP
 *       401:
 *         description: Missing fields
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
export async function POST(request: Request) {
  try {
    const { email, phoneNumber, otp } = await request.json();

    if ((!email && !phoneNumber) || !otp) {
      return NextResponse.json(
        { success: false, error: "Email/phone and OTP are required" },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findOne({
      $or: [
        // ...(email ? [{ email: email.toLowerCase().trim() }] : []),
        ...(phoneNumber ? [{ phoneNumber: phoneNumber.trim() }] : []),
      ],
    }).select("+otp +otpExpires +otpAttempts +otpBlockedUntil");

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    try {
      const isValid = await user.verifyOTP(otp);
      if (!isValid) {
        return NextResponse.json(
          { success: false, error: "Invalid OTP" },
          { status: 400 }
        );
      }

      // Mark user as verified if not already
      if (!user.isVerified) {
        user.isVerified = true;
        await user.save();
      }

      // Check if user already has a subscription
      let userSubscription = await UserSubscription.findOne({
        userId: user.id,
        isActive: true,
      });

      // Get free subscription plan
      const freeSubscription = await Subscription.findOne({
        name: SUBSCRIPTION_TYPES.FREE,
      });

      if (!freeSubscription) {
        throw new Error("Free subscription plan not found");
      }

      const now = new Date();
      const fiveYearsFromNow = new Date(now.setFullYear(now.getFullYear() + 5));

      if (!userSubscription) {
        // No active subscription found, create a free one
        userSubscription = new UserSubscription({
          planId: freeSubscription._id,
          userId: user.id,
          startDate: now,
          endDate: fiveYearsFromNow,
          paymentId: uuid4(),
          isActive: true,
          autoRenew: false,
          planSnapshot: {
            name: freeSubscription.name,
            price: freeSubscription.price,
            duration: freeSubscription.duration,
            features: freeSubscription.features,
          },
        });
        await userSubscription.save();
      } else if (userSubscription.endDate && userSubscription.endDate < now) {
        // Existing subscription has expired, deactivate it
        userSubscription.isActive = false;
        await userSubscription.save();

        // Create a new free subscription
        userSubscription = new UserSubscription({
          planId: freeSubscription._id,
          userId: user.id,
          startDate: now,
          endDate: fiveYearsFromNow,
          paymentId: uuid4(),
          isActive: true,
          autoRenew: false,
          planSnapshot: {
            name: freeSubscription.name,
            price: freeSubscription.price,
            duration: freeSubscription.duration,
            features: freeSubscription.features,
          },
        });
        await userSubscription.save();
      }

      // Generate JWT token
      //@ts-ignore
      const token = jwt.sign(
        {
          _id: user._id,
          phoneNumber: user.phoneNumber,
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );
      const getSubscription = await UserSubscription.findOne({
        userId: user._id,
        isActive: true,
      }).populate({
        path: "planId",
        model: Subscription,
        select: "name price duration color bgImage features message",
      });

      const { planId, userId, paymentId, isActive, autoRenew, ...rest } =
        getSubscription?.toObject() || {};

      const activePropertyCount = await Property.countDocuments({
        user: user._id,
        isActive: true,
      });

      const unreadMessageCount = await Message.countDocuments({
        receiver: user._id,
        status: MessageStatus.DELIVERED,
      });

      const totalMessagesCount = await Message.countDocuments({
        sender: user._id,
      });

      // Set secure, httpOnly cookie
      const response = NextResponse.json({
        success: true,
        user: {
          _id: user._id,
          phoneNumber: user.phoneNumber,
          gender: user.gender,
          name: user.name,
          image: user.image,
          isVerified: user.isVerified,
          activePropertyCount: activePropertyCount,
          messageLimitExceeded: false,
          totalMessagesCount,
          unreadMessageCount: unreadMessageCount,
          token: token,
          subscription: rest ? { ...rest, planSnapshot: planId } : null,
        },
      });

      // Set httpOnly cookie (more secure - can't be accessed by JavaScript)
      response.cookies.set("token", token, {
        httpOnly: true, // Prevents XSS attacks
        secure: process.env.NODE_ENV === "production", // HTTPS only in production
        sameSite: "strict", // CSRF protection
        maxAge: 7 * 24 * 60 * 60, // 7 days
        path: "/",
      });

      // Set HTTP-only cookie
      // response.cookies.set("token", token, {
      //   httpOnly: true,
      //   secure: process.env.NODE_ENV === "development",
      //   sameSite: "strict",
      //   maxAge: 7 * 24 * 60 * 60, // 7 days
      //   path: "/",
      // });

      return response;
    } catch (error: any) {
      return NextResponse.json(
        { success: false, error: error.message || "Invalid OTP" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
