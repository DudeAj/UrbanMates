class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public isOperational?: boolean,
    public status?: string
  ) {
    super(message);
    this.statusCode = statusCode;
    this.status = status || `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = isOperational || true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
