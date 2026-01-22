// src/app/api/property/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import Property from "@/lib/db/models/Property";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import { writeFile } from "fs/promises";
import { join } from "path";

// GET /api/property - Get all properties
import mongoose from "mongoose";
import { Like } from "@/lib/db/models/Like";

/**
 * @swagger
 * /api/listing:
 *   get:
 *     summary: Get user's property listings
 *     description: Retrieve properties created by the authenticated user.
 *     tags:
 *       - Listings
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of user's properties
 *       500:
 *         description: Server error
 */
export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    //filters
    const gender = searchParams.get("gender");
    const city = searchParams.get("q");
    const roomType = searchParams.get("roomType");

    const limit = parseInt(searchParams.get("limit") || "10");
    const page = parseInt(searchParams.get("page") || "1");
    const { user } = await getAuthenticatedUser();
    const userId = user?.id;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter: any = { isActive: true, user: user?.id };

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .lean()
        .populate({
          path: "user",
          select:
            "name email image phoneNumber preferences gender isVerified createdAt",
          model: "User",
          options: { lean: true },
        }),
      Property.countDocuments({ isActive: true, user: user?.id }),
    ]);

    let likedPropertyIds: string[] = [];

    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      const likedDocs = await Like.find({ userId }).select("propertyId").lean();
      likedPropertyIds = likedDocs.map((doc) => doc.propertyId.toString());
    }

    const updatedProperties = properties.map((prop) => {
      // Ensure user object is properly formatted
      const { user, ...rest } = prop;
      return {
        ...rest,
        user: {
          ...user,
          phoneNumber: prop.mobileVisible ? user.phoneNumber : null,
        },
        liked: likedPropertyIds.includes(prop?._id?.toString() || ""),
      };
    });

    return NextResponse.json({
      success: true,
      data: updatedProperties,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST /api/property - Create a new property

/**
 * @swagger
 * /api/listing:
 *   post:
 *     summary: Create property listing
 *     description: Create a new property listing for the authenticated user.
 *     tags:
 *       - Listings
 *     security:
 *       - bearerAuth: []
 *     requestBody:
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
