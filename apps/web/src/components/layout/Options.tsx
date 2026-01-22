import React, { useState } from "react";
import Image from "next/image";

const Options = () => {
  const [options] = useState([
    {
      id: 1,
      icons: "⚡",
      title: "Quick Move-ins",
      description:
        "Short on time? We specialize in last-minute flatshare finds. Move in within days, not weeks.",
    },
    {
      id: 2,
      icons: "👫",
      title: "Smart Roommate Matching",
      description:
        "Introvert or party animal? Early riser or night owl? Our filters help you find flatmates that actually match your lifestyle.",
    },
    {
      id: 3,
      icons: "🌟",
      title: "Community-Driven Reviews",
      description:
        "Check reviews from other flatsharers. Real experiences = real decisions.",
    },
    {
      id: 4,
      icons: "📊",
      title: "Smart Dashboard",
      description:
        "Track your chats, listings, and saved flats all in one place. Simple, smooth, sorted.",
    },
  ]);
  return (
    <div className="px-4 sm:px-6 lg:px-48 py-8">
      <div>
        <div className="grid grid-cols-1 gap-y-5 gap-x-5 sm:grid-cols-2 lg:grid-cols-2 gap-4">
          <div className="row-span-2 rounded-lg">
            <img
              src="/images/dashboard-grid-1.png"
              className="h-[350px] w-full object-contain"
              alt="dashboard-grid-1"
            />
          </div>

          {options.map((option) => (
            <div key={option.id} className="rounded-lg p-4 pr-10">
              <div className="flex items-center gap-2">
                <span>{option.icons}</span>
                <p className="text-lg font-bold">{option.title}</p>
              </div>
              <p className="text-[#6F7A86] text-md mt-3">
                {option.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Options;
