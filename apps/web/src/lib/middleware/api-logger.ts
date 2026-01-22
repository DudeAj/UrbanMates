// src/lib/middleware/api-logger.ts
import { NextRequest, NextResponse } from "next/server";
import logger, { logAPI } from "@/lib/logger";

export interface LogMetadata {
  userId?: string;
  ip?: string;
  userAgent?: string;
  [key: string]: any;
}

/**
 * Middleware wrapper for API routes to log requests and responses
 * @param handler - The API route handler function
 * @returns Wrapped handler with logging
 */
export function withLogging<T = any>(
  handler: (request: Request) => Promise<NextResponse<T>>
) {
  return async (request: Request): Promise<NextResponse<T>> => {
    const startTime = Date.now();
    const { method, url } = request;
    const { pathname, searchParams } = new URL(url);

    // Extract metadata
    const metadata: LogMetadata = {
      ip:
        request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    };

    // Log query params if present (excluding sensitive data)
    if (searchParams.toString()) {
      const sanitizedParams: Record<string, string> = {};
      searchParams.forEach((value, key) => {
        // Don't log sensitive parameters
        if (
          !["password", "token", "otp", "secret"].includes(key.toLowerCase())
        ) {
          sanitizedParams[key] = value;
        }
      });
      if (Object.keys(sanitizedParams).length > 0) {
        metadata.query = sanitizedParams;
      }
    }

    // Log incoming request
    logAPI.request(method, pathname, metadata);

    try {
      // Execute the handler
      const response = await handler(request);
      const duration = Date.now() - startTime;

      // Log successful response
      logAPI.response(method, pathname, response.status, duration, {
        ...metadata,
        success: response.status < 400,
      });

      return response;
    } catch (error: any) {
      const duration = Date.now() - startTime;

      // Log error
      logAPI.error(method, pathname, error, {
        ...metadata,
        duration,
      });

      // Re-throw to let Next.js handle it
      throw error;
    }
  };
}

/**
 * Log user action within an API route
 */
export function logUserAction(
  userId: string,
  action: string,
  details?: Record<string, any>
) {
  logger.info(`User action: ${action}`, {
    type: "user_action",
    userId,
    action,
    ...details,
  });
}

/**
 * Log authentication events
 */
export function logAuth(
  event:
    | "login"
    | "logout"
    | "register"
    | "otp_sent"
    | "otp_verified"
    | "failed_attempt",
  userId?: string,
  details?: Record<string, any>
) {
  logger.info(`Auth event: ${event}`, {
    type: "authentication",
    event,
    userId,
    ...details,
  });
}

/**
 * Log business events (property created, message sent, etc.)
 */
export function logBusinessEvent(event: string, details?: Record<string, any>) {
  logger.info(`Business event: ${event}`, {
    type: "business",
    event,
    ...details,
  });
}

/**
 * Log performance metrics
 */
export function logPerformance(
  operation: string,
  duration: number,
  details?: Record<string, any>
) {
  const level = duration > 1000 ? "warn" : "info";
  logger.log(level, `Performance: ${operation} took ${duration}ms`, {
    type: "performance",
    operation,
    duration,
    ...details,
  });
}
