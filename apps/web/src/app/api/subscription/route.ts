// src/app/api/subscription/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import { Subscription } from "@/lib/db/models/Subscription";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import { UserSubscription } from "@/lib/db/models/UserSubscription";
import crypto from "crypto";
import { PaymentOrder } from "@/lib/db/models/PamentOrder";
/**
 * @swagger
 * /api/subscription:
 *   get:
 *     summary: Get subscription plans
 *     description: Retrieve all active subscription plans.
 *     tags:
 *       - Subscriptions
 *     responses:
 *       200:
 *         description: List of subscription plans
 *       500:
 *         description: Server error
 */
export async function GET(request: Request) {
  try {
    await connectDB();
    const subscriptions = await Subscription.find({ isActive: true }).sort({
      createdAt: -1,
    });

    return NextResponse.json({
      success: true,
      data: subscriptions,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST /api/subscription - Create a new property
// export const POST = async (request: Request) => {
//   try {
//     await connectDB();
//     const {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       userId,
//       planId,
//     } = await request.json();

//     const body = razorpay_order_id + "|" + razorpay_payment_id;
//     const expectedSignature = crypto
//       .createHmac("sha256", process.env.RAZOR_PAY_KEY_SECRET!)
//       .update(body.toString())
//       .digest("hex");

//     if (expectedSignature !== razorpay_signature) {
//       return NextResponse.json(
//         { success: false, error: "Invalid signature" },
//         { status: 400 }
//       );
//     }

//     // Get plan details
//     const plan = await Subscription.findById(planId);
//     if (!plan) {
//       return NextResponse.json(
//         { success: false, error: "Plan not found" },
//         { status: 400 }
//       );
//     }

//     // Deactivate old subscription
//     await UserSubscription.updateMany(
//       { userId, isActive: true },
//       { $set: { isActive: false } }
//     );

//     // Create new subscription
//     const startDate = new Date();
//     const endDate =
//       plan.duration > 0
//         ? new Date(startDate.getTime() + plan.duration * 24 * 60 * 60 * 1000)
//         : null;

//     const newSub = await UserSubscription.create({
//       userId,
//       planId,
//       startDate,
//       endDate,
//       paymentId: razorpay_payment_id,
//       isActive: true,
//     });

//     return NextResponse.json({ success: true, subscription: newSub });
//   } catch (err: any) {
//     console.error(err);
//     return NextResponse.json(
//       { success: false, error: err.message },
//       { status: 500 }
//     );
//   }
// };

/**
 * @swagger
 * /api/subscription:
 *   post:
 *     summary: Verify payment and activate subscription
 *     description: Verify Razorpay payment and activate user subscription.
 *     tags:
 *       - Subscriptions
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - razorpay_order_id
 *               - razorpay_payment_id
 *               - razorpay_signature
 *               - userId
 *               - planId
 *             properties:
 *               razorpay_order_id:
 *                 type: string
 *               razorpay_payment_id:
 *                 type: string
 *               razorpay_signature:
 *                 type: string
 *               userId:
 *                 type: string
 *               planId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Subscription activated
 *       400:
 *         description: Invalid signature or plan not found
 *       404:
 *         description: Order not found
 *       500:
 *         description: Server error
 */
export const POST = async (request: Request) => {
  try {
    await connectDB();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
      planId,
    } = await request.json();

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZOR_PAY_KEY_SECRET!)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { success: false, error: "Invalid signature" },
        { status: 400 }
      );
    }

    // Validate PaymentOrder
    const order = await PaymentOrder.findOne({
      razorpayOrderId: razorpay_order_id,
      userId,
      planId,
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 }
      );
    }
    if (order.status === "paid") {
      return NextResponse.json(
        { success: true, message: "Already processed" },
        { status: 200 }
      );
    }

    // Mark order as paid
    order.status = "paid";
    await order.save();

    // Get plan details
    const plan = await Subscription.findById(planId);
    if (!plan) {
      return NextResponse.json(
        { success: false, error: "Plan not found" },
        { status: 400 }
      );
    }

    // Idempotency guard (avoid duplicates)
    const existing = await UserSubscription.findOne({
      paymentId: razorpay_payment_id,
    });
    if (existing) {
      return NextResponse.json({ success: true, subscription: existing });
    }

    // Deactivate old subscriptions
    await UserSubscription.updateMany(
      { userId, isActive: true },
      { $set: { isActive: false } }
    );

    // Calculate end date
    const startDate = new Date();
    const endDate =
      plan.duration > 0
        ? new Date(startDate.getTime() + plan.duration * 24 * 60 * 60 * 1000)
        : null;

    // Create new subscription with snapshot
    const newSub = await UserSubscription.create({
      userId,
      planId,
      startDate,
      endDate,
      paymentId: razorpay_payment_id,
      isActive: true,
      planSnapshot: {
        name: plan.name,
        price: plan.price,
        duration: plan.duration,
        features: plan.features,
      },
    });

    return NextResponse.json({ success: true, subscription: newSub });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
};
