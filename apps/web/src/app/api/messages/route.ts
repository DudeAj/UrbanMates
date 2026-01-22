import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import Message from "@/lib/db/models/Message";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import { checkSubscription } from "@/lib/utils/subscription";
import Conversation from "@/lib/db/models/Conversation";

/**
 * @swagger
 * /api/messages:
 *   get:
 *     summary: Get conversation messages
 *     description: Retrieve messages for a specific conversation.
 *     tags:
 *       - Messages
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of messages
 *       500:
 *         description: Server error
 */
export async function GET(req: Request) {
  await connectDB();

  const url = new URL(req.url);
  const conversationId = url.searchParams.get("conversationId");
  const { user } = await getAuthenticatedUser();

  //fetch all conversation based on the id
  const conversation = await Conversation.findById(conversationId);
  const receiverId = conversation?.participants.find(
    (id: string) => id !== user._id
  );

  // Fetch all messages sorted by creation date (oldest first)
  const messages = await Message.find({ conversation: conversationId }).sort({
    createdAt: 1,
  });
  // Check if user has active subscription
  const hasActiveSubscription = user?._id
    ? await checkSubscription(user._id)
    : false;

  // Premium users get all messages
  if (hasActiveSubscription) {
    return NextResponse.json(messages);
  }

  // Non-premium: limit to last 3 messages from each user
  const userMessages = [];
  const otherMessages = [];
  // Separate messages by sender
  for (const m of messages) {
    const isUserMsg = m.sender.toString() == user._id?.toString();

    if (isUserMsg) {
      userMessages.push(m);
    } else {
      otherMessages.push(m);
    }
  }

  // Get last 3 messages from each user
  const lastUserMessages = userMessages.slice(0, 3);
  const lastOtherMessages = otherMessages.slice(0, 3);

  // Combine and sort by creation date to maintain chronological order
  const limitedMessages = [...lastUserMessages, ...lastOtherMessages].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  return NextResponse.json(limitedMessages);
}

/**
 * @swagger
 * /api/messages:
 *   delete:
 *     summary: Delete a message
 *     description: Delete a specific message by ID.
 *     tags:
 *       - Messages
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Message deleted
 *       500:
 *         description: Server error
 */
export async function DELETE(req: Request) {
  await connectDB();
  const url = new URL(req.url);
  const messageId = url.searchParams.get("messageId");
  console.log("messageId", messageId);

  const message = await Message.findByIdAndDelete(messageId);
  return NextResponse.json(message);
}
