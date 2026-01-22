import React, { useState } from "react";
import Modal from "../ui/Modal";
import LogoImage from "../ui/LogoImage";
import { useSettingStore } from "@/store/settingStore";
import Button from "../ui/Button";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { useUserQueries } from "@/store/userStore";
import toast from "react-hot-toast";
import OtpInput from "react-otp-input";
import Link from "next/link";

type Credentials = {
  phoneNumber?: string;
  otp?: string;
};

const LoginModal = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading: isLoginLoading } = useUserQueries();
  const { closeLoginModal, loginModal, isOtpVerified, toggleOtpVerified } =
    useSettingStore();
  const [credentials, setCredentials] = useState<Credentials>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async (creds: Credentials) => {
    try {
      setIsLoading(true);
      setError(null);

      if (!creds.phoneNumber || creds.phoneNumber.length != 10) {
        toast.error("Enter a valid phone number")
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
      toggleOtpVerified();
      //   const callbackUrl = searchParams.get("callbackUrl") || "/";
      //   router.push(
      //     "?phoneNumber=" + creds.phoneNumber
      //   "&callbackUrl=" +
      //   callbackUrl
      //   );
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

  const handleResentOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post("/api/auth/otp/generate", {
        phoneNumber: credentials?.phoneNumber,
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

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const response = await login({
        phoneNumber: credentials?.phoneNumber as string,
        otp: credentials?.otp as string,
      });
      setCredentials({});
      closeLoginModal();
      //   toggleOtpVerified();

      //   router.push(callbackUrl || "/");
    } catch (error: any) {
      console.log(error?.response);
      toast.error(error?.response?.data?.error || error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  return (
    <Modal small isOpen={loginModal} onClose={closeLoginModal}>
      <div className="bg-white rounded-xl h-[88vh] lg:h-[88vh]">
        <div className="flex justify-center pt-5">
          <LogoImage className="w-[170px] md:w-[280px] h-[50px] md:h-[80px]" />
        </div>
        {isOtpVerified ? (
          <div className="flex justify-between flex-col lg:flex-row mt-12 items-center px-0 lg:px-20 h-[60vh]">
            <div className="w-full h-[150px] lg:h-[450px] px-6 lg:p-6">
              <img
                className="w-full h-full object-contain"
                src="/images/otp-image.svg"
                alt=""
              />
            </div>
            <div className="w-full flex items-end px-6 lg:px-8 py-10">
              <div className="w-full relative">
                <h2 className="text-xl text-center lg:text-left lg:text-4xl font-bold text-[#232957]">
                  OTP Verification
                </h2>
                <p className="text-[#6F7A86] text-sm lg:text-lg mt-3 text-center lg:text-left">
                  Enter OTP Code sent to{" "}
                  {credentials?.phoneNumber?.split("").slice(0, 2).join("")}
                  ****
                  {credentials?.phoneNumber?.split("").slice(6, 10).join("")}
                </p>
                <form
                  onSubmit={handleVerifyOtp}
                  className="space-y-4 mt-6 lg:mt-18"
                >
                  {/* <label className="block text-sm font-medium text-gray-700 mb-1">
                    Enter OTP
                  </label> */}

                  <OtpInput
                    value={credentials?.otp}
                    onChange={(otp) =>
                      setCredentials({ ...credentials, otp: otp })
                    }
                    numInputs={6}
                    skipDefaultStyles={true}
                    inputStyle="md:w-12 w-10 px-2 py-2 lg:py-3 text-center font-bold text-[#7065F0] border border-[#E0DEF7] bg-[#F7F7FD] text-base rounded-lg focus:outline-none focus:ring-1 focus:ring-[#7065F0] placeholder:text-[#7c8093] placeholder:font-normal"
                    inputType="number"
                    renderSeparator={<span className="w-4"> </span>}
                    renderInput={(props) => <input {...props} />}
                  />
                  {/* <input
                    name="otp"
                    value={credentials?.otp}
                    onChange={handleInputChange}
                    type="text"
                    placeholder="Enter OTP"
                    className="w-full px-3 py-2.5 border border-gray-300 bg-white text-base rounded-sm focus:outline-none focus:ring-1 focus:ring-[#7065F0] placeholder:text-gray-300"
                    disabled={isLoading}
                  /> */}
                  <p className="text-sm text-[#6F7A86]">
                    Didn’t get the OTP code?{" "}
                    <span
                      onClick={handleResentOtp}
                      className="text-[#7065F0] font-semibold cursor-pointer"
                    >
                      Resend OTP
                    </span>
                  </p>
                  <button
                    type="submit"
                    className="w-full mt-2  text-white py-4 bg-[#7065F0] text-base cursor-pointer font-semibold rounded-lg"
                    disabled={isLoading || !credentials?.otp?.trim()}
                  >
                    {isLoading ? "Verifying OTP..." : "Verify OTP"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-between flex-col lg:flex-row mt-12 h-auto lg:h-[60vh] px-0 lg:px-20">
            <div className="w-full h-[150px] px-6 lg:p-6 mt-8 lg:h-full">
              <img
                className="w-full h-full object-contain"
                src="/images/login-image.svg"
                alt=""
              />
            </div>
            <div className="w-full flex items-end lg:items-center px-6 pb-10 lg:py-10 mt-8">
              <div className="w-full relative">
                <h2 className="lg:text-4xl text-xl text-center lg:text-left font-bold text-[#232957]">
                  Enter Mobile Number
                </h2>
                <p className="text-[#6F7A86] text-sm lg:text-lg mt-3 text-center mx-auto lg:text-left">
                  We will send on sms with a 6 digit verification code on this
                  number
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSignIn(credentials);
                  }}
                  className="space-y-4 mt-6 lg:mt-18"
                >
                  <input
                    name="phoneNumber"
                    type="number"
                    placeholder="Enter Your Number"
                    className="w-full font-bold text-[#7065F0] px-3 py-4 border border-[#E0DEF7] bg-[#F7F7FD] text-base rounded-lg focus:outline-none focus:ring-1 focus:ring-[#7065F0] placeholder:text-[#7c8093] placeholder:font-normal mb-3"
                    onChange={handleInputChange}
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="submit"
                    className="w-full mt-2  text-white py-4 bg-[#7065F0] text-base cursor-pointer font-semibold rounded-lg"
                    disabled={isLoading || !credentials?.phoneNumber}
                  >
                    {isLoading ? "Sending..." : "Get Verification Code"}
                  </button>
                  <p className="text-xs w-4/5 mx-auto text-center">
                    By Clicking, I accept the{" "}
                    <Link
                      onClick={() => {
                        closeLoginModal();
                      }}
                      href="/terms-and-conditions"
                      className="text-[#7065F0] cursor-pointer underline"
                    >
                      Terms of Use
                    </Link>{" "}
                    &{" "}
                    <Link
                      onClick={() => {
                        closeLoginModal();
                      }}
                      href="/privacy-policy"
                      className="text-[#7065F0] cursor-pointer underline"
                    >
                      Privacy Policy
                    </Link>
                  </p>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default LoginModal;
