import React from "react";
import Button from "../ui/Button";
import { useRouter } from "next/navigation";

const NotFound = () => {
  const router = useRouter();
  return (
    <div className="flex items-center justify-center py-10">
      <div className="bg-white w-full px-4 md:px-48 text-center h-[50vh] flex items-center justify-center">
        <div className="p-16 w-full border border-dashed px-8 border-[#7065F0] rounded">
          <img
            src="/images/not-found.svg"
            alt=""
            className="w-56 h-56 mx-auto"
          />
          <p className="text-gray-400 mt-5 text-sm">
            You don't have access to this page redireting to homepage
          </p>
          <Button onClick={() => router.push("/")}>Go to Homepage</Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
