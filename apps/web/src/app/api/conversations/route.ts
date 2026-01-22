import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import { getOrCreateConversation } from "@/lib/utils/conversation";
import Conversation from "@/lib/db/models/Conversation";
import { connectDB } from "@/lib/db/connection";
import { checkSubscription } from "@/lib/utils/subscription";
import Message from "@/lib/db/models/Message";

/**
 * @swagger
 * /api/conversations:
 *   get:
 *     summary: Get user conversations
 *     description: Retrieve all conversations for the authenticated user.
 *     tags:
 *       - Conversations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of conversations
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export async function GET() {
  try {
    await connectDB();
    const { user } = await getAuthenticatedUser();

    if (!user?._id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // const conversations = await Conversation.find({
    //   participants: { $in: [user._id] },
    // })
    //   .populate("participants", "name image email") // Populate user info
    //   .populate("latestMessage") // Populate last message
    //   .populate("propertyId") // Populate property info
    //   .sort({ updatedAt: -1 }); // Latest conversations first

    const isPremium = (await checkSubscription(user._id)) ?? false;
    if (isPremium) {
      // Premium users → your normal find() is fine
      const conversations = await Conversation.find({
        participants: { $in: [user?._id] },
      })
        .populate("participants", "name image email")
        .populate("latestMessage")
        .populate("propertyId")
        .sort({ updatedAt: -1 });

      return NextResponse.json({ conversations });
    }

    // Non-premium optimized pipeline
    const conversations = await Conversation.aggregate([
      {
        $match: {
          participants: { $in: [user?._id] },
        },
      },

      // Put latestMessage and propertyId fields
      {
        $lookup: {
          from: "messages",
          localField: "latestMessage",
          foreignField: "_id",
          as: "latestMessage",
        },
      },
      { $unwind: { path: "$latestMessage", preserveNullAndEmptyArrays: true } },

      // Populate propertyId
      {
        $lookup: {
          from: "properties", // Make sure collection name is correct
          localField: "propertyId",
          foreignField: "_id",
          as: "propertyId",
        },
      },
      {
        $unwind: { path: "$propertyId", preserveNullAndEmptyArrays: true },
      },
      {
        $lookup: {
          from: "users",
          localField: "participants",
          foreignField: "_id",
          as: "participants",
        },
      },

      // Determine "other user"
      {
        $addFields: {
          otherUser: {
            $arrayElemAt: [
              {
                $filter: {
                  input: "$participants",
                  as: "p",
                  cond: { $ne: ["$$p._id", user?._id] },
                },
              },
              0,
            ],
          },
        },
      },

      // Count messages sent by other user
      {
        $lookup: {
          from: "messages",
          let: { convId: "$_id", otherId: "$otherUser._id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$conversation", "$$convId"] },
                    { $eq: ["$sender", "$$otherId"] },
                  ],
                },
              },
            },
            { $count: "count" },
          ],
          as: "otherPersonMessageCount",
        },
      },

      // Lookup block status
      {
        $lookup: {
          from: "blockusers",
          let: { userId: user._id, otherUserId: "$otherUser._id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $or: [
                    {
                      $and: [
                        { $eq: ["$blockerId", "$$userId"] },
                        { $eq: ["$blockedId", "$$otherUserId"] },
                      ],
                    },
                    {
                      $and: [
                        { $eq: ["$blockerId", "$$otherUserId"] },
                        { $eq: ["$blockedId", "$$userId"] },
                      ],
                    },
                  ],
                },
              },
            },
          ],
          as: "blockStatus",
        },
      },

      // Convert empty to 0 and set block flags
      {
        $addFields: {
          otherPersonMessageCount: {
            $ifNull: [
              { $arrayElemAt: ["$otherPersonMessageCount.count", 0] },
              0,
            ],
          },
          blockRecord: { $arrayElemAt: ["$blockStatus", 0] },
        },
      },
      {
        $addFields: {
          isBlocked: { $gt: [{ $size: "$blockStatus" }, 0] },
          blockedByMe: {
            $cond: {
              if: { $gt: [{ $size: "$blockStatus" }, 0] },
              then: { $eq: ["$blockRecord.blockerId", user._id] },
              else: false,
            },
          },
        },
      },
      // REMOVE otherUser and temp fields from final response
      {
        $unset: ["otherUser", "blockStatus", "blockRecord"],
      },
      {
        $sort: { updatedAt: -1 },
      },
    ]);

    return NextResponse.json({ conversations });

    // return NextResponse.json({ conversations });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Something went wrong", details: error },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/conversations:
 *   post:
 *     summary: Create or get conversation
 *     description: Create a new conversation or get existing one between users.
 *     tags:
 *       - Conversations
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - receiverId
 *             properties:
 *               receiverId:
 *                 type: string
 *               propertyId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Conversation created or retrieved
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export async function POST(request: Request) {
  try {
    const { receiverId, propertyId } = await request.json();
    const { user } = await getAuthenticatedUser();
    if (!user || !receiverId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    //@ts-ignore
    const conversation = await getOrCreateConversation(
      user._id,
      receiverId,
      propertyId
    );

    return NextResponse.json({ conversation });
  } catch (error) {
    console.log("error", error);
    return NextResponse.json(
      { error: "Failed to create or get conversation" },
      { status: 500 }
    );
  }
}
