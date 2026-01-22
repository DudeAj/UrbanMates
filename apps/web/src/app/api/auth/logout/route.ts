import { NextResponse } from "next/server";

export async function POST() {
  // In a real app, you might want to invalidate the token on the server side
  const response = NextResponse.json({ message: "Logged out successfully" });

  // Clear the HTTP-only cookie if you're using it
  // Clear the token cookie
  response.cookies.set("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0, // Immediately expire
    path: "/",
  });

  // localStorage.removeItem("token");
  // localStorage.removeItem("user");

  return response;
}
