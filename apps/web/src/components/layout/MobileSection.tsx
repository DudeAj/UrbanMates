import React from "react";

const MobileSection = () => {
  return (
    <div className="px-4 md:px-8 lg:px-48 py-3 md:py-20">
      <div className="flex items-center justify-center">
        <img className="w-[95%]" src="/images/screen.png" alt="mobile" />
      </div>
      <h2 className="text-center text-2xl font-bold mt-5 lg:mt-10">
        Get the Flatshare karo App
      </h2>
      <p className="text-center text-md mt-2 text-[#6F7A86]">
        We'll send you a link. just open it on your phone to download the app.
      </p>
      <div className="flex flex-col md:flex-row w-full items-center gap-3 justify-center mt-5 lg:mt-10">
        <div className="flex gap-3 w-full md:w-1/2">
          <div className="flex items-end border border-gray-300 p-4 rounded-lg gap-2">
            <span className="text-xs">IN</span>+91
          </div>
          <input
            className="w-full border outline-none border-gray-300 p-4 rounded-lg"
            type="text"
            placeholder="Enter Mobile Number"
          />
        </div>
        <button className="bg-[#6535E4] text-white w-full md:w-auto mt-3 md:mt-0 px-10 py-4 rounded-lg">
          Share The Link
        </button>
      </div>
      <div className="flex p-2 px-8 md:px-0 items-center gap-2 justify-center mt-3 lg:mt-10">
        <img
          className="w-1/2 md:w-[180px]"
          src="/images/google-play-badge.png"
          alt="google-play"
        />
        <img
          className="w-1/2 md:w-[180px]"
          src="/images/app-store-badge.png"
          alt="app-store"
        />
      </div>
      <p className="text-center text-md mt-2 md:mt-5 text-[#6F7A86] ">
        For better customer experience and satisfaction, Download Our Mobile
        Apps now!
      </p>
    </div>
  );
};

export default MobileSection;
