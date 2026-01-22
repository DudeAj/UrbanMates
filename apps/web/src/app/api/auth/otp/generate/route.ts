import { NextResponse } from "next/server";
import User from "@/lib/db/models/User";
import { connectDB } from "@/lib/db/connection";
import { isValidPhoneNumber } from "@/lib/utils/validation";
import rateLimit from "@/lib/rate-limit";
import twilio from "twilio";
import { randomImageSelector } from "@/helper/randomImages";

// Rate limiting: 5 requests per 15 minutes
// const limiter = rateLimit({
//   interval: 15 * 60 * 1000, // 15 minutes
//   uniqueTokenPerInterval: 500,
// });

// In src/app/api/auth/otp/generate/route.ts

/**
 * @swagger
 * /api/auth/otp/generate:
 *   post:
 *     summary: Generate OTP
 *     description: Generate and send an OTP to the provided phone number.
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phoneNumber
 *             properties:
 *               phoneNumber:
 *                 type: string
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *       400:
 *         description: Invalid phone number
 *       429:
 *         description: Too many requests
 *       500:
 *         description: Server error
 */
export async function POST(request: Request) {
  try {
    let phoneNumber: string;

    try {
      const body = await request.json();
      phoneNumber = body.phoneNumber?.trim();
    } catch (error) {
      return NextResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    // Input validation
    if (!phoneNumber) {
      return NextResponse.json(
        { success: false, error: "Phone number is required" },
        { status: 400 }
      );
    }

    if (!isValidPhoneNumber(phoneNumber)) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide a valid 10-digit phone number",
        },
        { status: 400 }
      );
    }

    const ip = request.headers.get("x-forwarded-for") || "unknown";

    // Apply rate limiting
    // try {
    //   await limiter.check(5, ip); // 5 requests per interval
    // } catch {
    //   return NextResponse.json(
    //     { success: false, error: 'Too many requests, please try again later' },
    //     { status: 429 }
    //   );
    // }

    try {
      await connectDB();

      // Find or create user
      const existingUser = await User.findOne({
        phoneNumber,
      }).select("+otpAttempts +otpBlockedUntil +lastOtpRequest");

      let user = existingUser;
      const now = new Date();

      // Check if user is blocked from requesting OTP
      if (user?.otpBlockedUntil && user.otpBlockedUntil > now) {
        const remainingTime = Math.ceil(
          (user.otpBlockedUntil.getTime() - now.getTime()) / 1000 / 60
        );
        return NextResponse.json(
          {
            success: false,
            error: `Too many OTP attempts. Please try again in ${remainingTime} minutes.`,
          },
          { status: 429 }
        );
      }

      if (!user) {
        try {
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
        } catch (error) {
          console.error("Error creating new user:", error);
          return NextResponse.json(
            {
              success: false,
              error: "Failed to create user account. Please try again.",
            },
            { status: 500 }
          );
        }
      }

      // Generate and send OTP
      try {
        const otp = await user.generateOTP();
        user.lastOtpRequest = now;
        await user.save();

        console.log("user", otp);
        // In production, you would send the OTP via SMS or email

        // if(phoneNumber=='7906228022') {
        //   const client = twilio(
        //     process.env.TWILIO_ACCOUNT_SID,
        //     process.env.TWILIO_AUTH_TOKEN
        //   );

        //   await client.messages.create({
        //     body: `Hi, your OTP is ${otp}`,
        //     from: process.env.TWILIO_PHONE_NUMBER,
        //     to: `+91${phoneNumber}`,
        //   });
        // }
        await fetch(
          `https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.FAST2SMS_API_KEY}&route=otp&variables_values=${otp}&flash=0&numbers=${phoneNumber}&schedule_time=`
        );

        return NextResponse.json({
          success: true,
          message: "OTP sent successfully",
          // otp,
          // Only include OTP in development for testing
          // ...(process.env.NODE_ENV === 'development' && { otp }),
          isNewUser: !existingUser,
        });
      } catch (error: any) {
        console.error("Error generating OTP:", error);
        return NextResponse.json(
          {
            success: false,
            error: error.message || "Failed to generate OTP. Please try again.",
          },
          { status: 500 }
        );
      }
    } catch (error) {
      console.error("Database error:", error);
      return NextResponse.json(
        { success: false, error: "Database error. Please try again." },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Unexpected error in OTP generation:", error);
    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred. Please try again.",
      },
      { status: 500 }
    );
  }
}
