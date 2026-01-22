// File: app/api/razorpay-webhook/route.ts

import type { NextApiRequest, NextApiResponse } from "next";
import { NextResponse } from "next/server";
import type { Readable } from "stream";
import crypto from "crypto";

export const config = {
  api: {
    bodyParser: false, // Required: Read raw body for signature verification
  },
};

// Helper to buffer the request stream
async function buffer(readable: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of readable) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET as string;

export default async function POST(req: NextApiRequest, res: NextApiResponse) {
  const sig = req.headers["x-razorpay-signature"] as string;

  // Get the raw body as Buffer
  const rawBodyBuffer = await buffer(req);
  const rawBody = rawBodyBuffer.toString("utf8");

  const expectedSig = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (sig !== expectedSig) {
    return res
      .status(400)
      .json({ status: "failure", message: "Invalid signature." });
  }

  // Webhook is verified, process event
  const event = JSON.parse(rawBody);

  // TODO: Handle specific events like payment.captured, order.paid, etc.
  // Example:
  // if(event.event === "payment.captured") {...}

  return res.status(200).json({ status: "ok" });
}
