// Example: How to use logging in API routes

// ============================================
// Example 1: Using withLogging middleware wrapper
// ============================================

// src/app/api/example/route.ts
import { NextResponse } from "next/server";
import { withLogging } from "@/lib/middleware/api-logger";
import { connectDB } from "@/lib/db/connection";
import logger from "@/lib/logger";

async function handler(request: Request) {
  try {
    await connectDB();

    // Your API logic here
    const data = { message: "Success" };

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    logger.error("Error in example route", { error: error.message });
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Export with logging wrapper
export const GET = withLogging(handler);
export const POST = withLogging(handler);

// ============================================
// Example 2: Manual logging in existing routes
// ============================================

// src/app/api/property/route.ts (updated)
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import Property from "@/lib/db/models/Property";
import { getAuthenticatedUser } from "@/lib/utils/auth";
import logger, { logAPI } from "@/lib/logger";
import { logBusinessEvent, logPerformance } from "@/lib/middleware/api-logger";

export async function GET(request: Request) {
  const startTime = Date.now();
  const { pathname } = new URL(request.url);

  try {
    await connectDB();

    // ... your existing code ...

    const properties = []; // your query result

    // Log business event
    logBusinessEvent("properties_fetched", {
      count: properties.length,
      userId: "user-id-here",
    });

    // Log performance
    const duration = Date.now() - startTime;
    logPerformance("fetch_properties", duration, {
      count: properties.length,
    });

    return NextResponse.json({ success: true, data: properties });
  } catch (error: any) {
    // Log error with context
    logAPI.error("GET", pathname, error, {
      userId: "user-id-here",
    });

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// ============================================
// Example 3: Authentication logging
// ============================================

// src/app/api/auth/otp/verify/route.ts (updated)
import { NextResponse } from "next/server";
import { logAuth, logUserAction } from "@/lib/middleware/api-logger";
import logger from "@/lib/logger";

export async function POST(request: Request) {
  try {
    const { phoneNumber, otp } = await request.json();

    // Log OTP verification attempt
    logAuth("otp_verified", undefined, { phoneNumber });

    // ... verification logic ...

    const user = { _id: "user-id", phoneNumber };

    // Log successful login
    logAuth("login", user._id, {
      phoneNumber,
      method: "otp",
    });

    // Log user action
    logUserAction(user._id, "logged_in", {
      method: "otp",
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    // Log failed attempt
    logAuth("failed_attempt", undefined, {
      error: error.message,
      phoneNumber: "***", // Don't log full phone number in errors
    });

    logger.error("OTP verification failed", {
      error: error.message,
      stack: error.stack,
    });

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// ============================================
// Example 4: Database operation logging
// ============================================

import { logDB } from "@/lib/logger";

async function createProperty(data: any) {
  const startTime = Date.now();

  try {
    const property = new Property(data);
    await property.save();

    const duration = Date.now() - startTime;
    logDB.query("create", "properties", duration);

    return property;
  } catch (error: any) {
    logDB.error("create", "properties", error);
    throw error;
  }
}

// ============================================
// Example 5: Custom structured logging
// ============================================

import logger from "@/lib/logger";

// Log with custom metadata
logger.info("User uploaded images", {
  type: "file_upload",
  userId: "user-123",
  fileCount: 3,
  totalSize: 1024000,
  fileTypes: ["jpg", "png"],
});

// Log warnings
logger.warn("Rate limit approaching", {
  type: "rate_limit",
  userId: "user-123",
  currentCount: 45,
  limit: 50,
});

// Log errors with stack trace
try {
  // some operation
} catch (error: any) {
  logger.error("Operation failed", {
    type: "operation_error",
    operation: "payment_processing",
    error: {
      message: error.message,
      stack: error.stack,
      code: error.code,
    },
  });
}

// ============================================
// Environment Variables (add to .env)
// ============================================

/*
# Logging configuration
LOG_LEVEL=info                    # debug, info, warn, error
ENABLE_FILE_LOGGING=true          # Enable file logging in development
NODE_ENV=production               # production or development
*/
