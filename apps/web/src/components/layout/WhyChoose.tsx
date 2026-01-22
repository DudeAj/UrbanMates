import React from "react";
import Image from "next/image";
import Heading from "../ui/Heading";

const WhyChoose = () => {
  // bg-gradient-to-r from-[#6535E4] to-[#B083F6]
  return (
    <>
      <div className="px-4 lg:px-48">
        <div className=" text-white rounded-lg p-0 md:p-14">
          <Heading
            title="Why Choose us flatsharekaro?"
            description=" Use our smart filters to connect with people who match your vibe,
            lifestyle, and schedule. Flatsharing doesn’t have to be random."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-x-20 mt-7 lg:mt-14 px-4 md:px-0">
            <div>
              <div className="p-4 mb-4 h-[200px]">
                <img
                  src="/images/choose-1.svg"
                  className="h-full mx-auto"
                  alt="dashboard-grid-1"
                />
              </div>
              <p className="font-bold text-md text-black text-center md:text-left">
                Roommate Matching
              </p>
              <p className="text-sm mt-2 text-[#6F7A86] text-center md:text-left">
                Find flatmates who match your vibe, lifestyle, and budget.
              </p>
            </div>
            <div>
              <div className="p-4 mb-4 h-[200px]">
                <img
                  src="/images/choose-2.svg"
                  className="h-full mx-auto"
                  alt="dashboard-grid-1"
                />
              </div>
              <p className="font-bold text-md text-black text-center md:text-left  ">
                Trusted by Thousands
              </p>
              <p className="text-sm mt-2 text-[#6F7A86]  text-center md:text-left">
                Join a growing community of students, working professionals, and
                digital nomads across India.
              </p>
            </div>
            <div>
              <div className="p-4 mb-4 h-[200px]">
                <img
                  src="/images/choose-3.svg"
                  className="h-full mx-auto"
                  alt="dashboard-grid-1"
                />
              </div>
              <p className="font-bold text-md text-black text-center md:text-left">
                Verified Listings
              </p>
              <p className="text-sm mt-2 text-[#6F7A86]  text-center md:text-left">
                Every flatshare is checked and real—no scams, no shady
                surprises.
              </p>
            </div>
          </div>
        </div>
        <div className="my-14 mb-0 md:mb-14 pt-3 md:pt-14 bg-[#E0F0FF] rounded-lg">
          <h2 className="text-lg md:text-3xl lg:text-5xl font-bold text-[#68988C] px-4 md:px-16">
            Quick Search - Save time , Skip the Stress
          </h2>
          <div className="flex flex-row px-4 md:px-16 justify-between items-center mt-2 md:mt-14">
            <div className="text-[#428399] mb-7">
              <p className="text-xs flex md:text-xl lg:text-3xl font-normal">
                <span className="mr-2">🔍</span>Find verified listings
              </p>
              <p className="text-xs md:text-xl lg:text-3xl font-normal mt-3 md:mt-7">
                <span className="mr-2"> 🛏️</span> Match with like-minded
                flatmates
              </p>
              <p className="text-xs md:text-xl lg:text-3xl font-normal mt-3 md:mt-7">
                <span className="mr-2"> 📍</span> Explore shared spaces near you
              </p>
            </div>
            <div className="">
              <img
                className="w-[10rem] md:w-[15rem] lg:w-[370px]"
                src="/images/search-image.svg"
                alt=""
              />
            </div>
          </div>
        </div>
      </div>
      <div
        className="px-4 md:px-23 lg:px-48 mt-10 md:mt-32 relative"
        style={{
          backgroundImage: "url('/images/bg-image.svg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Heading
          title="Looking for the perfect flatmate? Or an affordable room in the city?"
          description=" Use our smart filters to connect with people who match your vibe,
          lifestyle, and schedule. Flatsharing doesn’t have to be random."
        />

        <div className="my-10">
          <div className="flex justify-between gap-10">
            <div className="w-full md:w-1/3 mt-10">
              <p className="text-[1rem] md:text-[1.5rem] font-semibold text-center md:text-left">
                👫 Smart Roommate Matching
              </p>
              <p className="text-[0.8rem] md:text-[1rem] mt-2.5 text-[#6F7A86] text-center md:text-left">
                Introvert or party animal? Early riser or night owl? Our filters
                help you find flatmates that actually match your lifestyle.
              </p>
            </div>
            <div className="w-full md:w-1/3">
              <p className="text-[1rem] md:text-[1.5rem] font-semibold text-center md:text-left">
                🌟 Community-Driven Reviews
              </p>
              <p className="text-[0.8rem] md:text-[1rem] mt-2.5 text-[#6F7A86] text-center md:text-left">
                Check reviews from other flatsharers. Real experiences = real
                decisions.
              </p>
            </div>
          </div>
          <div className="flex justify-center mt-10 mb-3 md:mt-0">
            <img
              src="/images/friends-image.svg"
              alt=""
              className="w-1/2 md:w-[364px] md:h-[243px] h-full"
            />
          </div>
          <div className="flex justify-between gap-8">
            <div className="w-full md:w-1/3 mt-10">
              <p className="text-[1rem] md:text-[1.5rem] font-semibold text-center md:text-left">
                📊 Smart Dashboard
              </p>
              <p className="text-[0.8rem] md:text-[1rem] mt-2.5 text-[#6F7A86] text-center md:text-left">
                Track your chats, listings, and saved flats all in one place.
                Simple, smooth, sorted.
              </p>
            </div>
            <div className="w-full md:w-1/3">
              <p className="text-[1rem] md:text-[1.5rem] font-semibold text-center md:text-left">
                ⚡ Quick Move-ins
              </p>
              <p className="text-[0.8rem] md:text-[1rem] mt-2.5 text-[#6F7A86]">
                Short on time? We specialize in last-minute flatshare finds.
                Move in within days, not weeks.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WhyChoose;
