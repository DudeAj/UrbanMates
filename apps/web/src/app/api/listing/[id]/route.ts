import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import Property from "@/lib/db/models/Property";
import { Types } from "mongoose";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import { User } from "@/lib/types/user";
import { join } from "path";
import { writeFile } from "fs/promises";
import Conversation from "@/lib/db/models/Conversation";
type tParams = Promise<{ id: string }>;

// GET /api/property/[id] - Get a single property
export async function GET(
  request: NextRequest,
  { params }: { params: tParams }
) {
  const { id } = await params;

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

    // Convert to plain object to modify
    const propertyObj = property.toObject ? property.toObject() : property;

    // Conditionally include phone number based on mobileVisible
    if (propertyObj.user) {
      const user = propertyObj.user as User;
      propertyObj.user = {
        ...user,
        phoneNumber: propertyObj.mobileVisible ? user.phoneNumber : null,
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

    // 1️⃣ Collect uploaded files
    const imageFiles = formData.getAll("images") as File[];

    // 2️⃣ Collect removed URLs
    const removedUrls = formData.getAll("removedUrls") as string[];

    // 3️⃣ Start with existing images, remove unwanted ones
    let imageUrls = existingProperty.images
      ? existingProperty.images.filter(
          (url: string) => !removedUrls.includes(url)
        )
      : [];

    // 4️⃣ Add new uploaded files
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

    // 5️⃣ Other updates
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

    const conversation = await Conversation.findOne({
      property: id,
    });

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
