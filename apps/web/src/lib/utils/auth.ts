// utils/auth.ts
import Cookies from "js-cookie";
import { cookies, headers } from "next/headers";
import jwt from "jsonwebtoken";
import User from "../db/models/User";
// Alternative: Using js-cookie library (npm install js-cookie @types/js-cookie)

export const setAuthToken = (token: string) => {
  localStorage.setItem("token", token);
  Cookies.set("token", token, {
    expires: 7,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
};

export const removeAuthToken = () => {
  localStorage.removeItem("token");
  // localStorage.removeItem("user");
  Cookies.remove("token");
};

export const getAuthToken = () => {
  // For client-side use
  return localStorage.getItem("token");
};

export const getCookiesToken = () => {
  // For server-side use
  return Cookies.get("token");
};

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export async function getAuthenticatedUser() {
  try {
    let token;
    const headersList = await headers();
    if (headersList.get("authorization")?.split(" ")[1]) {
      token = headersList.get("authorization")?.split(" ")[1];
    } else {
      const cookieStore = await cookies();
      token = cookieStore.get("token")?.value;
    }

    if (!token) {
      return { error: "No token provided", status: 401 };
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET) as { phoneNumber: string };

    if (!decoded.phoneNumber) {
      return { error: "Invalid token", status: 401 };
    }

    // Find user by phone number
    const user = await User.findOne({
      phoneNumber: decoded.phoneNumber,
    }).select("-otp -otpExpires -otpAttempts -otpBlockedUntil -__v");

    if (!user) {
      return { error: "User not found", status: 404 };
    }

    return { user };
  } catch (error) {
    console.error("Authentication error:", error);
    return {
      error:
        error instanceof jwt.JsonWebTokenError
          ? "Invalid token"
          : "Authentication failed",
      status: 401,
    };
  }
}
