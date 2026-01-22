import { NextResponse, NextRequest } from "next/server";
import Razorpay from "razorpay";
import { Subscription } from "@/lib/db/models/Subscription";
import { PaymentOrder } from "@/lib/db/models/PamentOrder";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import { connectDB } from "@/lib/db/connection";

/**
 * @swagger
 * /api/create-order:
 *   post:
 *     summary: Create payment order
 *     description: Create a Razorpay payment order for subscription.
 *     tags:
 *       - Payment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - subscriptionId
 *             properties:
 *               subscriptionId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Order created successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Subscription not found
 *       500:
 *         description: Server error
 */
export const POST = async (request: NextRequest) => {
  try {
    await connectDB();
    const { subscriptionId } = await request.json();
    const { user } = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscription = await Subscription.findById(subscriptionId);
    if (!subscription || !subscription.isActive) {
      return NextResponse.json(
        { error: "Subscription not found" },
        { status: 404 }
      );
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZOR_PAY_KEY_ID!,
      key_secret: process.env.RAZOR_PAY_KEY_SECRET!,
    });

    const order = await razorpay.orders.create({
      amount: subscription.price * 100, // paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    // Save to DB
    await PaymentOrder.create({
      userId: user._id,
      planId: subscription._id,
      razorpayOrderId: order.id,
      amount: subscription.price,
      currency: "INR",
      status: "created",
    });

    return NextResponse.json(
      {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        subscription: {
          id: subscription._id,
          name: subscription.name,
          price: subscription.price,
          duration: subscription.duration,
          features: subscription.features,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
};
