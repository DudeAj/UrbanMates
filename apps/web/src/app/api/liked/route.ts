import { getAuthenticatedUser } from "@/lib/utils/auth";
import { NextResponse } from "next/server";
import { Like } from "@/lib/db/models/Like";

/**
 * @swagger
 * /api/liked:
 *   get:
 *     summary: Get liked properties
 *     description: Retrieve all properties liked by the authenticated user.
 *     tags:
 *       - Likes
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of liked properties
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export const GET = async (request: Request) => {
  try {
    const { user } = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const likedFlats = await Like.find({ userId: user.id }).populate(
      "propertyId"
    );

    return NextResponse.json(
      { success: true, data: likedFlats },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
};

/**
 * @swagger
 * /api/liked:
 *   post:
 *     summary: Like or unlike property
 *     description: Toggle like status for a property.
 *     tags:
 *       - Likes
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - propertyId
 *             properties:
 *               propertyId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Property liked/unliked successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export const POST = async (request: Request) => {
  try {
    const { user } = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { propertyId } = await request.json();

    const existingLike = await Like.findOne({
      propertyId,
      userId: user.id,
    });

    if (existingLike) {
      // Unlike: remove the like
      await Like.deleteOne({ _id: existingLike._id });

      return NextResponse.json(
        { success: true, message: "Flat unliked", liked: false },
        { status: 200 }
      );
    }

    // Like: create new like record
    const newLike = new Like({
      propertyId,
      userId: user.id,
    });

    await newLike.save();

    return NextResponse.json(
      { success: true, data: newLike, liked: true },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
};
