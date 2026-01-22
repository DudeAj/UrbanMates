// src/app/api/property/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import Property from "@/lib/db/models/Property";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import { writeFile } from "fs/promises";
import { join } from "path";
import { checkSubscription } from "@/lib/utils/subscription";

// GET /api/property - Get all properties
/**
 * @swagger
 * /api/property:
 *   get:
 *     summary: Retrieve a list of properties
 *     description: Get all properties with optional filtering for gender, city, room type, etc.
 *     tags:
 *       - Properties
 *     parameters:
 *       - in: query
 *         name: gender
 *         schema:
 *           type: string
 *         description: Filter by gender
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *         description: Filter by city
 *       - in: query
 *         name: roomType
 *         schema:
 *           type: string
 *         description: Filter by room type
 *       - in: query
 *         name: furnished
 *         schema:
 *           type: string
 *         description: Filter by furnishing status
 *       - in: query
 *         name: minRent
 *         schema:
 *           type: number
 *         description: Minimum rent
 *       - in: query
 *         name: maxRent
 *         schema:
 *           type: number
 *         description: Maximum rent
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *     responses:
 *       200:
 *         description: A list of properties
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                 pagination:
 *                   type: object
 *       500:
 *         description: Server error
 */
import mongoose from "mongoose";
import { Like } from "@/lib/db/models/Like";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    //filters
    const gender = searchParams.get("gender");
    const city = searchParams.get("city");
    const roomType = searchParams.get("roomType");
    const furnished = searchParams.get("furnished");
    const minRent = searchParams.get("minRent");
    const maxRent = searchParams.get("maxRent");

    const limit = parseInt(searchParams.get("limit") || "10");
    const page = parseInt(searchParams.get("page") || "1");
    const { user } = await getAuthenticatedUser();
    const userId = user?.id;
    const skip = (page - 1) * limit;

    // Build match filter for aggregation
    const matchFilter: any = { isActive: true };

    if (gender) {
      matchFilter.gender = { $regex: new RegExp(`^${gender}$`, "i") };
    }

    if (city) {
      const words = city
        .split(",")
        .map((w) => w.trim().toLowerCase())
        .filter(Boolean);
      if (words.length) {
        const pattern = words.map((w) => `\\b${w}\\b`).join("|");
        matchFilter.location = { $regex: new RegExp(pattern, "i") };
      }
    }

    if (roomType) {
      matchFilter.roomType = { $regex: new RegExp(`^${roomType}$`, "i") };
    }

    if (furnished) {
      matchFilter.furnished = { $regex: new RegExp(`^${furnished}$`, "i") };
    }

    if (minRent || maxRent) {
      matchFilter.rent = {};
      const min = parseFloat(minRent || "");
      const max = parseFloat(maxRent || "");
      if (!isNaN(min)) matchFilter.rent.$gte = min;
      if (!isNaN(max)) matchFilter.rent.$lte = max;
    }

    // Check subscription once
    const hasActiveSubscription = userId
      ? await checkSubscription(userId)
      : false;

    // Convert userId to ObjectId if valid
    const userObjectId =
      userId && mongoose.Types.ObjectId.isValid(userId)
        ? new mongoose.Types.ObjectId(userId)
        : null;

    // Optimized aggregation pipeline - combines all queries into one
    const [result] = await Property.aggregate([
      // Stage 1: Match active properties with filters
      { $match: matchFilter },

      // Stage 2: Add facet for pagination and total count
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: skip },
            { $limit: limit },

            // Lookup user data
            {
              $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user",
              },
            },
            { $unwind: "$user" },

            // Lookup likes if user is authenticated
            ...(userObjectId
              ? [
                  {
                    $lookup: {
                      from: "likes",
                      let: { propertyId: "$_id" },
                      pipeline: [
                        {
                          $match: {
                            $expr: {
                              $and: [
                                { $eq: ["$propertyId", "$$propertyId"] },
                                { $eq: ["$userId", userObjectId] },
                              ],
                            },
                          },
                        },
                      ],
                      as: "likeData",
                    },
                  },
                ]
              : []),

            // Project final shape
            {
              $project: {
                _id: 1,
                description: hasActiveSubscription ? "$description" : null,
                mobileVisible: 1,
                status: 1,
                furnished: 1,
                gender: 1,
                highlights: 1,
                occupancy: 1,
                rent: 1,
                amenities: 1,
                images: 1,
                location: 1,
                isActive: 1,
                teamInterest: 1,
                pgInterest: 1,
                roomType: 1,
                createdAt: 1,
                updatedAt: 1,
                user: {
                  _id: "$user._id",
                  name: "$user.name",
                  email: "$user.email",
                  image: "$user.image",
                  phoneNumber: {
                    $cond: {
                      if: {
                        $and: [
                          { $eq: ["$mobileVisible", true] },
                          { $eq: [hasActiveSubscription, true] },
                        ],
                      },
                      then: "$user.phoneNumber",
                      else: null,
                    },
                  },
                  preferences: "$user.preferences",
                  gender: "$user.gender",
                  isVerified: "$user.isVerified",
                  createdAt: "$user.createdAt",
                },
                liked: userObjectId
                  ? { $gt: [{ $size: "$likeData" }, 0] }
                  : { $literal: false },
              },
            },
          ],
        },
      },
    ]);

    const total = result.metadata[0]?.total || 0;
    const properties = result.data || [];

    return NextResponse.json({
      success: true,
      data: properties,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error: any) {
    console.error("Error fetching properties:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST /api/property - Create a new property
/**
 * @swagger
 * /api/property:
 *   post:
 *     summary: Create a new property
 *     description: Create a new property listing with images.
 *     tags:
 *       - Properties
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               description:
 *                 type: string
 *               gender:
 *                 type: string
 *               occupancy:
 *                 type: string
 *               rent:
 *                 type: number
 *               roomType:
 *                 type: string
 *               location:
 *                 type: string
 *               mobileVisible:
 *                 type: boolean
 *               amenities:
 *                 type: array
 *                 items:
 *                   type: string
 *               highlights:
 *                 type: array
 *                 items:
 *                   type: string
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Property created successfully
 *       400:
 *         description: Invalid input or property already exists
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

export async function POST(request: Request) {
  try {
    const { user } = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const existingProperty = await Property.findOne({
      user: user.id,
      isActive: true,
    });
    if (existingProperty) {
      return NextResponse.json(
        { success: false, error: "You already have a property posted" },
        { status: 400 }
      );
    }

    await connectDB();
    const formData = await request.formData();
    const imageFiles = formData.getAll("images") as File[];
    const imageUrls: string[] = [];

    // Loop through each uploaded file
    for (const file of imageFiles) {
      if (file instanceof File) {
        // Convert file to buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Generate a unique filename (to avoid overwrites)
        const timestamp = Date.now();
        const ext = file.name.split(".").pop();
        const filename = `property-${timestamp}.${ext}`;

        // Define the upload directory (inside `public/uploads`)
        const uploadDir = join(process.cwd(), "uploads");
        const filePath = join(uploadDir, filename);

        // Save the file to the filesystem
        await writeFile(filePath, buffer);

        // Store the public URL (accessible via `/uploads/filename`)
        imageUrls.push(`/uploads/${filename}`);
      }
    }

    // Create property
    const property = new Property({
      description: formData.get("description"),
      mobileVisible: formData.get("mobileVisible") === "true",
      gender: formData.get("gender"),
      highlights: formData.getAll("highlights"),
      occupancy: formData.get("occupancy"),
      rent: parseFloat(formData.get("rent") as string),
      roomType: formData.get("roomType"),
      amenities: formData.getAll("amenities"),
      images: imageUrls,
      location: formData.get("location"),
      user: user.id,
    });

    await property.save();

    return NextResponse.json(
      { success: true, data: property },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
