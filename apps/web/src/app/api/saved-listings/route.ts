import { getAuthenticatedUser } from "@/lib/utils/auth";
import { NextResponse } from "next/server";
import { Like } from "@/lib/db/models/Like";
import { connectDB } from "@/lib/db/connection";

/**
 * @swagger
 * /api/saved-listings:
 *   get:
 *     summary: Get saved listings
 *     description: Retrieve all saved/liked properties for the authenticated user.
 *     tags:
 *       - Saved Listings
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of saved properties
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export const GET = async (request: Request) => {
  try {
    await connectDB();

    const { user } = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Find all likes for the current user and populate the property details
    const likedProperties = await Like.find({ userId: user.id })
      .populate({
        path: "propertyId",
        populate: {
          path: "user",
          model: "User",
        },
      })
      .lean();

    // Filter out any null properties (in case a property was deleted)
    const validLikedProperties = likedProperties
      .filter((like: any) => like.propertyId !== null)
      .map((like: any) => ({
        ...like.propertyId,
        liked: true, // Since these are all liked properties
      }));

    return NextResponse.json(
      {
        success: true,
        data: validLikedProperties,
        total: validLikedProperties.length,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching saved listings:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
};
