"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";

// Components
import Button from "@/components/ui/Button";
import LogoImage from "@/components/ui/LogoImage";
import axios from "axios";
import { useUserQueries } from "@/store/userStore";

type Credentials = {
  phoneNumber?: string;
};

const Login = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser } = useUserQueries();

  const [credentials, setCredentials] = useState<Credentials>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if user is already logged in
  useEffect(() => {
    if (currentUser) {
      router.push("/");
    }
  }, [currentUser]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSignIn = async (creds: Credentials) => {
    try {
      setIsLoading(true);
      setError(null);

      if (!creds.phoneNumber) {
        throw new Error("Phone number is required");
      }
      console.log("creds", creds);
      const response = await axios.post("/api/auth/otp/generate", {
        phoneNumber: creds.phoneNumber,
      });

      const data = response.data;

      if (!data.success) {
        throw new Error(data.error || "Login failed");
      }
      const callbackUrl = searchParams.get("callbackUrl") || "/";
      router.push(
        "/verify-otp?phoneNumber=" +
          creds.phoneNumber +
          "&callbackUrl=" +
          callbackUrl
      );
    } catch (err) {
      console.error("Login error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred during login. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // useEffect(() => {
  //   if (status === "authenticated") {
  //     router.push("/");
  //   }
  // }, [status]);

  // // Show loading state while checking session
  // if (status === "loading") {
  //   return (
  //     <div className="flex items-center justify-center min-h-screen">
  //       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#7065F0]"></div>
  //     </div>
  //   );
  // }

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
          <h1 className="text-2xl font-bold text-gray-800">Welcome Back</h1>
          <p className="text-gray-600">Sign in to continue to FlatShareKaro</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div className="relative">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSignIn(credentials);
              }}
              className="space-y-4"
            >
              <input
                name="phoneNumber"
                type="number"
                placeholder="Enter your phone number"
                className="w-full px-3 py-2.5 border border-gray-300 bg-white text-base rounded-sm focus:outline-none focus:ring-1 focus:ring-[#7065F0] placeholder:text-gray-300 mb-3"
                onChange={handleInputChange}
                disabled={isLoading}
                required
              />
              <Button
                type="submit"
                bgColor="#7065F0"
                className="w-full mt-4 text-white py-2.5 text-base cursor-pointer rounded-sm"
                disabled={isLoading || !credentials?.phoneNumber}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            {/* <div className="mt-4 text-center text-sm">
              <p>
                Don't have an account?{" "}
                <a href="/signup" className="text-blue-600 hover:underline">
                  Sign up
                </a>
              </p>
            </div> */}

            <div className="mt-6 text-center text-sm text-gray-600">
              <p>
                By continuing, you agree to our Terms of Service and Privacy
                Policy
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
