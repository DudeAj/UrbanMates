import { Router } from "express";
import { generateOtp, verifyOtp } from "../controllers/authController";

const router = Router();

/**
 * POST /api/v1/auth/otp/generate
 * Generate and send OTP to phone number
 */
router.post("/otp/generate", generateOtp);

/**
 * POST /api/v1/auth/otp/verify
 * Verify OTP and authenticate user
 */
router.post("/otp/verify", verifyOtp);

export default router;
