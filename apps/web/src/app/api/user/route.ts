import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db/connection";
import User from "@/lib/db/models/User";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import { UserSubscription } from "@/lib/db/models/UserSubscription";
import { Subscription } from "@/lib/db/models/Subscription";
import { join } from "path";
import { writeFile } from "fs/promises";
import Property from "@/lib/db/models/Property";
import { SUBSCRIPTION_TYPES } from "@/constant";
import uuid4 from "uuid4";
import Message, { MessageStatus } from "@/lib/db/models/Message";

// Connect to MongoDB
await connectDB();

/**
 * @swagger
 * /api/user:
 *   get:
 *     summary: Get user profile
 *     description: Retrieve the authenticated user's profile.
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile data
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export async function GET(request: Request) {
  try {
    const { user, error, status } = await getAuthenticatedUser();

    if (error || !user) {
      return NextResponse.json(
        { message: error || "User not found" },
        { status: status || 401 }
      );
    }

    // Get user's active subscription with populated subscription details
    let userSubscription = await UserSubscription.findOne({
      userId: user._id,
      isActive: true,
    }).populate({
      path: "planId",
      model: Subscription,
      select: "name price duration color bgImage features message isActive",
    });

    // if user has no active subscription, assign free plan
    if (!userSubscription) {
      // Get free subscription plan
      const freeSubscription = await Subscription.findOne({
        name: SUBSCRIPTION_TYPES.FREE,
      });
      if (!userSubscription) {
        const now = new Date();
        const fiveYearsFromNow = new Date(
          now.setFullYear(now.getFullYear() + 5)
        );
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
      }
    }

    // Convert Mongoose document to plain object and remove sensitive fields
    const userObj = user.toObject();
    let response: any = { ...userObj };
    const activePropertyCount = await Property.countDocuments({
      user: user._id,
      isActive: true,
    });

    // If you want 3 messages free per user across entire app,
    const totalMessagesCount = await Message.countDocuments({
      sender: user._id,
    });

    const unreadMessageCount = await Message.countDocuments({
      receiver: user._id,
      readAt: MessageStatus.DELIVERED,
    });

    if (userSubscription) {
      const { planId, userId, ...rest } = userSubscription.toObject();
      // Prepare response object with type safety
      const { autoRenew, paymentId, isActive, ...paymentRest } = rest;
      response = {
        ...userObj,
        subscription: rest
          ? {
              ...paymentRest,
            }
          : null,
        activePropertyCount,
        //added the limit to 1000 messages per user
        messageLimitExceeded: totalMessagesCount >= 1000,
        totalMessagesCount,
        unreadMessageCount,
      };

      // Safely remove sensitive fields
      const sensitiveFields = [
        "lastOtpRequest",
        "otp",
        "otpExpires",
        "otpAttempts",
        "otpBlockedUntil",
        "__v",
      ];

      sensitiveFields.forEach((field) => {
        if (field in response) {
          delete (response as any)[field];
        }
      });
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/user:
 *   post:
 *     summary: Update user profile
 *     description: Update user profile including name, gender, preferences, and profile image.
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               gender:
 *                 type: string
 *               preferences:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Invalid input
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
export async function POST(request: Request) {
  try {
    const { user } = await getAuthenticatedUser();

    // const { name, gender, image, preferences } = await request.json();

    const formData = await request.formData();
    let imageUrl: string | undefined = undefined;
    const imageFile = formData.get("image") as File;
    if (Array.isArray(imageFile) && imageFile?.includes("avatar")) {
      //@ts-ignore
      imageUrl = imageFile;
    } else {
      if (imageFile) {
        // Convert file to buffer
        const bytes = await imageFile.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Generate a unique filename (to avoid overwrites)
        const timestamp = Date.now();
        const ext = imageFile.name.split(".").pop();
        const filename = `property-${timestamp}.${ext}`;

        // Define the upload directory (inside `public/uploads`)
        const uploadDir = join(process.cwd(), "uploads");
        const filePath = join(uploadDir, filename);

        // Save the file to the filesystem
        await writeFile(filePath, buffer);

        // Store the public URL (accessible via `/uploads/filename`)
        imageUrl = `/uploads/${filename}`;
      }
    }

    const name = formData.get("name");
    const gender = formData.get("gender");
    const preferences = formData.get("preferences");

    // Validate input
    if (name !== undefined && typeof name !== "string") {
      return NextResponse.json(
        { message: "Name must be a string" },
        { status: 400 }
      );
    }

    // if (
    //   gender !== undefined &&
    //   (typeof gender !== "number" || gender < 0 || gender > 3)
    // ) {
    //   return NextResponse.json(
    //     { message: "Invalid gender value" },
    //     { status: 400 }
    //   );
    // }

    // Find and update user
    const updatedUser = await User.findOneAndUpdate(
      { phoneNumber: user?.phoneNumber },
      {
        $set: {
          ...(name !== undefined && { name }),
          ...(gender !== undefined && { gender }),
          ...(imageUrl && { image: imageUrl }),
          ...(preferences && { preferences }),
        },
      },
      {
        new: true,
        select: "-otp -otpExpires -otpAttempts -otpBlockedUntil -__v",
      }
    );

    if (!updatedUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    // Convert Mongoose document to plain object and remove sensitive fields
    const userObj = updatedUser.toObject();
    // delete userObj._id;
    delete userObj.lastOtpRequest;

    const userSubscription = await UserSubscription.findOne({
      userId: updatedUser._id,
      isActive: true,
    }).populate({
      path: "planId",
      model: Subscription,
      select: "name price duration color bgImage features message isActive",
    });

    // Convert Mongoose document to plain object and remove sensitive fields
    let response: any = { ...userObj };
    if (userSubscription) {
      const { planId, userId, ...rest } = userSubscription.toObject();
      // Prepare response object with type safety
      response = {
        ...userObj,
        subscription: rest
          ? {
              ...rest,
              plan: planId,
            }
          : null,
      };

      // Safely remove sensitive fields
      const sensitiveFields = [
        "lastOtpRequest",
        "otp",
        "otpExpires",
        "otpAttempts",
        "otpBlockedUntil",
        "__v",
      ];

      sensitiveFields.forEach((field) => {
        if (field in response) {
          delete (response as any)[field];
        }
      });
    }

    return NextResponse.json({
      message: "Profile updated successfully",
      user: response,
    });
  } catch (error) {
    console.error("Error updating user profile:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/user:
 *   patch:
 *     summary: Update user preferences
 *     description: Update user preferences separately.
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               preferences:
 *                 type: object
 *     responses:
 *       200:
 *         description: Preferences updated successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
export async function PATCH(request: Request) {
  try {
    const { user } = await getAuthenticatedUser();
    const { preferences } = await request.json();

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const updatedUser = await User.findOneAndUpdate(
      { _id: user?._id },
      {
        $set: {
          preferences,
        },
      },
      {
        new: true,
        select: "-otp -otpExpires -otpAttempts -otpBlockedUntil -__v",
      }
    );

    if (!updatedUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    // Convert Mongoose document to plain object and remove sensitive fields
    const userObj = updatedUser.toObject();
    // delete userObj._id;
    delete userObj.lastOtpRequest;

    // Get user's active subscription with populated subscription details
    const userSubscription = await UserSubscription.findOne({
      userId: user._id,
      isActive: true,
    }).populate({
      path: "planId",
      model: Subscription,
      select: "name price duration color bgImage features message isActive",
    });

    // Convert Mongoose document to plain object and remove sensitive fields
    let response: any = { ...userObj };
    if (userSubscription) {
      const { planId, userId, ...rest } = userSubscription.toObject();
      // Prepare response object with type safety
      response = {
        ...userObj,
        subscription: rest
          ? {
              ...rest,
              plan: planId,
            }
          : null,
      };

      // Safely remove sensitive fields
      const sensitiveFields = [
        "lastOtpRequest",
        "otp",
        "otpExpires",
        "otpAttempts",
        "otpBlockedUntil",
        "__v",
      ];

      sensitiveFields.forEach((field) => {
        if (field in response) {
          delete (response as any)[field];
        }
      });
    }

    return NextResponse.json({
      message: "Profile updated successfully",
      user: response,
    });
  } catch (error) {
    console.error("Error updating user profile:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
