// IMAGE UPLOAD ENDPOINT
// src/app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { writeFile } from "fs/promises";
import path from "path";
import { getAuthenticatedUser } from "@/lib/utils/auth";
// import { authOptions } from "../auth/options";

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // In a real application, you would use a service like AWS S3 or Cloudinary
    // For simplicity, we'll save to the public directory
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create a unique filename
    const fileName = `${uuidv4()}-${file.name}`;
    const imagePath = path.join(process.cwd(), "uploads", fileName);

    // Save the file
    await writeFile(imagePath, buffer);

    // Return the URL to access the file
    return NextResponse.json({
      url: `/uploads/${fileName}`,
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Error uploading file" },
      { status: 500 }
    );
  }
}
