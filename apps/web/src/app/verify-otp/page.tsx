"use client";
import Button from "@/components/ui/Button";
import LogoImage from "@/components/ui/LogoImage";
import { useUserQueries } from "@/store/userStore";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useState } from "react";
import toast from "react-hot-toast";

const VerifyOtp = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [otp, setOtp] = useState("");
  const { login, isLoading } = useUserQueries();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOtp(e.target.value);
  };
  const phoneNumber = searchParams.get("phoneNumber");
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const handleVerifyOtp = async () => {
    try {
      const response = await login({ phoneNumber: phoneNumber as string, otp });
      router.push(callbackUrl || "/");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleResentOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post("/api/auth/otp/generate", {
        phoneNumber: phoneNumber,
      });

      const data = response.data;

      if (!data.success) {
        throw new Error(data.error || "Failed to send OTP");
      }
      toast.success("otp sended again");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send OTP");
    }
  };

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen p-4 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage:
          "url(https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&q=80)",
      }}
    >
      <div className="absolute inset-0 bg-black opacity-50"></div>
      <div className="relative z-10 w-full max-w-md bg-white p-6 md:p-8 rounded-lg shadow-lg">
        <div className="flex flex-col items-center mb-6">
          <LogoImage className="h-28 w-56 mb-3" />
          <h1 className="text-2xl font-bold text-gray-800">OTP Verification</h1>
          <p className="text-gray-600">
            Enter OTP Code sent to {phoneNumber?.split("").slice(0, 2).join("")}
            ****{phoneNumber?.split("").slice(6, 10).join("")}
          </p>
        </div>

        {/* {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
            {error.message}
          </div>
        )} */}

        <div className="space-y-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Enter OTP
          </label>
          <input
            name="otp"
            value={otp}
            onChange={handleInputChange}
            type="text"
            placeholder="Enter OTP"
            className="w-full px-3 py-2.5 border border-gray-300 bg-white text-base rounded-sm focus:outline-none focus:ring-1 focus:ring-[#7065F0] placeholder:text-gray-300"
            disabled={isLoading}
          />
          <p>
            Didn’t get the OTP code?{" "}
            <span
              onClick={handleResentOtp}
              className="text-[#7065F0] font-semibold cursor-pointer"
            >
              Resend OTP
            </span>
          </p>
          <Button
            onClick={handleVerifyOtp}
            bgColor="#7065F0"
            className="w-full mt-4 text-white py-2.5 text-base cursor-pointer rounded-sm"
            disabled={isLoading || !otp.trim()}
          >
            {isLoading ? "Verifying OTP..." : "Verify OTP"}
          </Button>

          <div className="flex items-center my-4">
            <div className="flex-1 h-px bg-gray-300"></div>
          </div>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>
              By continuing, you agree to our Terms of Service and Privacy
              Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
