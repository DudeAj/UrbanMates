import React from "react";
import Button from "../ui/Button";
import { useUserQueries } from "@/store/userStore";

const Bottom = () => {
  const { currentUser } = useUserQueries();
  return (
    <div className="px-4 md:px-24 lg:px-48 mt-0 lg:mt-10 py-5 lg:py-18 bg-gradient-to-r from-[#6737E5] to-[#8B5CED] text-white">
      <div className="flex w-full justify-between items-center gap-10">
        <div className="w-full md:w-1/2">
          <h3 className="text-lg lg:text-2xl font-bold">
            Become a find Real Flatmate
          </h3>
          <div className="flex gap-2">
            <div className="h-1 rounded-full bg-white w-5 mt-4" />
            <div className="h-1 rounded-full bg-white w-14 mt-4" />
          </div>
          <p className=" text-sm lg:text-base mt-5">
            Use Timeline to plan projects right the time how the type is pieces
            fit together.
          </p>
        </div>
        <div className="w-full md:w-1/2 hidden md:flex items-center relative">
          {/* {!currentUser && (
            <button className="text-[#6737E5] bg-white px-4 py-2 hover:cursor-pointer rounded-sm font-bold">
              Login Now!
            </button>
          )} */}
          <img
            src="/images/building.svg"
            alt="bottom"
            className="w-[300px] h-[300px] absolute right-0 -bottom-[70px]"
          />
        </div>
      </div>
    </div>
  );
};

export default Bottom;
