"use client";
import { useState } from "react";
import EmailIcon from "../icons/EmailIcon";
import LocationIcon from "../icons/LocationIcon";
import PhoneIcon from "../icons/PhoneIcon";
import LogoImage from "../ui/LogoImage";
import { IoLogoLinkedin, IoLogoInstagram } from "react-icons/io5";
import { usePathname, useRouter } from "next/navigation";
export interface IFooterProps {
  className?: string;
}

const Footer = () => {
  const router = useRouter();

  const [cities, setCites] = useState([
    "Gurugram",
    "Noida",
    "Delhi",
    "Bangalore",
    "Chennai",
    "Hyderabad",
  ]);
  const pathname = usePathname();

  if (pathname.includes("property") || pathname.includes("chat")) return null;
  return (
    <div className={"bg-[#232957] px-4 md:px-16 lg:px-48 py-8 md:py-10"}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 lg:gap-20 justify-between border-b border-white pb-10">
        <div className="w-full col-span-1 md:col-span-1 flex flex-col items-center md:items-start justify-start">
          <div className="flex flex-col items-center md:items-start justify-center">
            <LogoImage width={200} height={30} color="#ffffff" />
            <p className="text-md text-white text-normal mt-5">
              No brokers. No drama. Just good roommates
            </p>
          </div>
        </div>
        <div className="w-full hidden md:flex flex-col gap-2">
          <div className="mb-2">
            <h3 className="text-2xl font-bold text-white">Flatmates</h3>
          </div>
          {cities.map((city) => {
            return (
              <p
                key={city}
                onClick={() => router.push("/property?q=" + city)}
                className="text-white text-sm hover:cursor-pointer hover:text-[#7065F0]"
              >
                Flats in {city}
              </p>
            );
          })}
        </div>
        <div className="w-full ml-5 md:ml-0 flex flex-col gap-5">
          <div className="mb-2">
            <h3 className="text-2xl font-bold text-white">Contact</h3>
          </div>
          {/* <a href="tel:+9174******67">
            <p className="text-white text-sm flex gap-2 items-centerx">
              <PhoneIcon /> +91 74******67
            </p>
          </a> */}
          <a href="mailto:support@flatsharekaro.in">
            <p className="text-white text-sm flex gap-2 items-center">
              <EmailIcon /> support@flatsharekaro.in
            </p>
          </a>
          <a
            target="_blank"
            href="https://www.google.com/maps/place/1/33/34+Sector+24,+Gurugram/@28.512452,77.226166,17z/data=!3m1!4b1!4m5!3m4!1s0x390ce5662226c21b:0x5b5b5b5b5b5b5b5b!8m2!3d28.512452!4d77.226166"
          >
            <p className="text-white text-sm flex gap-2 items-center">
              <LocationIcon /> The Circle - Coworking Space at Huda City Centre
            </p>
          </a>
        </div>
        <div className="w-full ml-5 md:ml-0 flex flex-col gap-5">
          <div className="mb-2">
            <h3 className="text-2xl font-bold text-white">Links</h3>
          </div>
          <a
            href="/privacy-policy"
            className="text-white text-sm cursor-pointer"
          >
            Privacy Policy
          </a>
          <a
            href="/terms-and-conditions"
            className="text-white text-sm cursor-pointer"
          >
            Terms and Conditions
          </a>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 mt-8">
        <div className="text-gray-300 flex lg:justify-start justify-center gap-5 text-center md:text-right">
          <a target="_blank" href="https://www.linkedin.com/company/flatsharekaro">
            <IoLogoLinkedin size={24} />
          </a>
          <a target="_blank" href="https://www.instagram.com/flatsharekaro">
            <IoLogoInstagram size={24} />
          </a>
        </div>
        <p className="text-gray-300 mt-5 md:mt-0 text-center text-md">
          © 2025 Flatsharekaro.in
        </p>
        <p className="text-gray-300 text-center lg:text-end text-md">
          <a href="https://www.flatsharekaro.in">www.flatsharekaro.in</a>
        </p>
      </div>
    </div>
  );
};

export default Footer;
