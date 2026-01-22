import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import BlockUser from "@/lib/db/models/BlockUser";
import mongoose from "mongoose";

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const { targetUserId } = body;

    if (!targetUserId) {
      return NextResponse.json(
        { error: "Target user ID is required" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return NextResponse.json(
        { error: "Invalid target user ID" },
        { status: 400 }
      );
    }

    const { user, error, status } = await getAuthenticatedUser();

    if (error || !user) {
      return NextResponse.json(
        { error: error || "User not found" },
        { status: status || 404 }
      );
    }

    // Check if already blocked
    const existingBlock = await BlockUser.findOne({
      blockerId: user._id,
      blockedId: targetUserId,
    });

    let isBlocked = false;

    if (existingBlock) {
      // Unblock
      await BlockUser.findByIdAndDelete(existingBlock._id);
      isBlocked = false;
    } else {
      // Block
      await BlockUser.create({
        blockerId: user._id,
        blockedId: targetUserId,
      });
      isBlocked = true;
    }

    return NextResponse.json({
      success: true,
      message: isBlocked
        ? "User blocked successfully"
        : "User unblocked successfully",
      isBlocked: isBlocked,
    });
  } catch (error: any) {
    console.error("Error blocking user:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
