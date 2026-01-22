import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import Report from "@/lib/db/models/Report";

// CREATE a new report
/**
 * @swagger
 * /api/report:
 *   post:
 *     summary: Create a report
 *     description: Report a property or user.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - message
 *             properties:
 *               propertyId:
 *                 type: string
 *               reportedUserId:
 *                 type: string
 *               userId:
 *                 type: string
 *               message:
 *                 type: string
 *     responses:
 *       201:
 *         description: Report created
 *       400:
 *         description: Invalid input or already reported
 *       500:
 *         description: Server error
 */
export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();

    const { propertyId, userId, message, reportedUserId } = body;

    if ((!propertyId && !reportedUserId) || !userId || !message) {
      return NextResponse.json(
        {
          error:
            "Either propertyId or reportedUserId is required, along with userId and message",
        },
        { status: 400 }
      );
    }

    const query: any = { userId };
    if (propertyId) query.propertyId = propertyId;
    if (reportedUserId) query.reportedUserId = reportedUserId;

    const existingReported = await Report.findOne(query);

    if (existingReported) {
      return NextResponse.json(
        { error: "You have already reported this." },
        { status: 400 }
      );
    }

    const reportData: any = {
      userId,
      message,
    };
    if (propertyId) reportData.propertyId = propertyId;
    if (reportedUserId) reportData.reportedUserId = reportedUserId;

    const report = await Report.create(reportData);

    return NextResponse.json({ success: true, data: report }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Something went wrong" },
      { status: 500 }
    );
  }
}

// GET all reports
/**
 * @swagger
 * /api/report:
 *   get:
 *     summary: Get all reports
 *     description: Retrieve all reports (admin only).
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of reports
 *       500:
 *         description: Server error
 */
export async function GET() {
  try {
    await connectDB();

    const reports = await Report.find()
      .populate("propertyId", "title address") // populate property info if needed
      .populate("userId", "name email") // populate user info if needed
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: reports }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
