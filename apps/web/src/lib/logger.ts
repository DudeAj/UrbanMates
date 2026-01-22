// src/lib/logger.ts
import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import path from "path";

const logDir = path.join(process.cwd(), "logs");

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Console format for development (colorized and readable)
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

// Create transports
const transports: winston.transport[] = [
  // Console transport
  new winston.transports.Console({
    format: process.env.NODE_ENV === "production" ? logFormat : consoleFormat,
    level: process.env.NODE_ENV === "production" ? "info" : "debug",
  }),
];

// Add file transports only in production or if explicitly enabled
if (
  process.env.NODE_ENV === "production" ||
  process.env.ENABLE_FILE_LOGGING === "true"
) {
  // Combined log file (all logs)
  transports.push(
    new DailyRotateFile({
      filename: path.join(logDir, "combined-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "14d",
      format: logFormat,
      level: "info",
    })
  );

  // Error log file (errors only)
  transports.push(
    new DailyRotateFile({
      filename: path.join(logDir, "error-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "30d",
      format: logFormat,
      level: "error",
    })
  );

  // API log file (HTTP requests)
  transports.push(
    new DailyRotateFile({
      filename: path.join(logDir, "api-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "14d",
      format: logFormat,
      level: "http",
    })
  );
}

// Create the logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: logFormat,
  transports,
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join(logDir, "exceptions.log"),
    }),
  ],
  rejectionHandlers: [
    new winston.transports.File({
      filename: path.join(logDir, "rejections.log"),
    }),
  ],
});

// Add custom log level for HTTP requests
winston.addColors({
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  debug: "blue",
});

export default logger;

// Helper functions for common logging patterns
export const logAPI = {
  request: (method: string, path: string, meta?: Record<string, any>) => {
    logger.http(`${method} ${path}`, { type: "request", ...meta });
  },
  response: (
    method: string,
    path: string,
    status: number,
    duration: number,
    meta?: Record<string, any>
  ) => {
    logger.http(`${method} ${path} ${status} - ${duration}ms`, {
      type: "response",
      status,
      duration,
      ...meta,
    });
  },
  error: (
    method: string,
    path: string,
    error: Error,
    meta?: Record<string, any>
  ) => {
    logger.error(`${method} ${path} - ${error.message}`, {
      type: "error",
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name,
      },
      ...meta,
    });
  },
};

// Database query logger
export const logDB = {
  query: (operation: string, collection: string, duration?: number) => {
    logger.debug(`DB ${operation} on ${collection}`, {
      type: "database",
      operation,
      collection,
      duration,
    });
  },
  error: (operation: string, collection: string, error: Error) => {
    logger.error(`DB ${operation} on ${collection} failed`, {
      type: "database",
      operation,
      collection,
      error: {
        message: error.message,
        stack: error.stack,
      },
    });
  },
};
