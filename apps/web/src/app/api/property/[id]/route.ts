import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import Property from "@/lib/db/models/Property";
import { Types } from "mongoose";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import { checkSubscription } from "@/lib/utils/subscription";
import { User } from "@/lib/types/user";
type tParams = Promise<{ id: string }>;

// GET /api/property/[id] - Get a single property
/**
 * @swagger
 * /api/property/{id}:
 *   get:
 *     summary: Get a single property
 *     description: Retrieve details of a specific property by its ID.
 *     tags:
 *       - Properties
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Property ID
 *     responses:
 *       200:
 *         description: Property details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *       400:
 *         description: Invalid property ID
 *       404:
 *         description: Property not found
 *       500:
 *         description: Server error
 */
export async function GET(
  request: NextRequest,
  { params }: { params: tParams }
) {
  const { id } = await params;
  const { user } = await getAuthenticatedUser();

  try {
    await connectDB();

    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid property ID" },
        { status: 400 }
      );
    }

    const property = await Property.findOne({
      _id: id,
      isActive: true,
    }).populate({
      path: "user",
      select:
        "name email image phoneNumber preferences gender isVerified createdAt",
      model: "User",
      options: { lean: true },
    });

    if (!property) {
      return NextResponse.json(
        { success: false, error: "Property not found" },
        { status: 404 }
      );
    }

    // Check subscription status - only authenticated users can have subscriptions
    const hasActiveSubscription = user?.id
      ? await checkSubscription(user.id)
      : false;

    // Convert to plain object to modify
    const propertyObj = property.toObject ? property.toObject() : property;

    // Gate description for non-subscribers or unauthenticated users
    if (!hasActiveSubscription) {
      // Hide description when no active subscription or user is not authenticated
      // @ts-ignore: runtime shaping for API response
      propertyObj.description = null;
    }

    if (propertyObj.user) {
      const user = propertyObj.user as User;
      propertyObj.user = {
        ...user,
        phoneNumber:
          propertyObj.mobileVisible && hasActiveSubscription
            ? user.phoneNumber
            : null,
      } as User;
    }

    return NextResponse.json({ success: true, data: propertyObj });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/property/[id] - Update a property
/**
 * @swagger
 * /api/property/{id}:
 *   put:
 *     summary: Update a property
 *     description: Update details of an existing property.
 *     tags:
 *       - Properties
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Property ID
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
 *       200:
 *         description: Property updated successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Property not found
 *       500:
 *         description: Server error
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: tParams }
) {
  const { id } = await params;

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

    const existingProperty = await Property.findOne({
      _id: id,
      user: user.id,
    });

    if (!existingProperty) {
      return NextResponse.json(
        { success: false, error: "Property not found or access denied" },
        { status: 404 }
      );
    }

    const imageFiles = formData.getAll("images") as File[];
    const imageUrls = existingProperty.images
      ? [...existingProperty.images]
      : [];

    for (const file of imageFiles) {
      if (file instanceof File) {
        imageUrls.push(file.name); // Replace with actual uploaded URL
      }
    }

    const updates: Partial<typeof existingProperty> = {
      description:
        (formData.get("description") as string) || existingProperty.description,
      mobileVisible: formData.get("mobileVisible") === "true",
      gender: (formData.get("gender") as string) || existingProperty.gender,
      highlights:
        formData.getAll("highlights").length > 0
          ? (formData.getAll("highlights") as string[])
          : existingProperty.highlights,
      occupancy:
        (formData.get("occupancy") as string) || existingProperty.occupancy,
      rent: formData.get("rent")
        ? parseFloat(formData.get("rent") as string)
        : existingProperty.rent,
      amenities:
        formData.getAll("amenities").length > 0
          ? (formData.getAll("amenities") as string[])
          : existingProperty.amenities,
      images: imageUrls,
      location:
        (formData.get("location") as string) || existingProperty.location,
    };

    const updatedProperty = await Property.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    );

    return NextResponse.json({ success: true, data: updatedProperty });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/property/[id] - Soft delete a property
/**
 * @swagger
 * /api/property/{id}:
 *   delete:
 *     summary: Delete a property
 *     description: Soft delete a property by setting isActive to false.
 *     tags:
 *       - Properties
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Property ID
 *     responses:
 *       200:
 *         description: Property deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Property not found
 *       500:
 *         description: Server error
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: tParams }
) {
  const { id } = await params;

  try {
    const { user } = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const result = await Property.findOneAndUpdate(
      {
        _id: id,
        user: user.id,
      },
      { $set: { isActive: false } },
      { new: true }
    );

    if (!result) {
      return NextResponse.json(
        { success: false, error: "Property not found or access denied" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Property deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
