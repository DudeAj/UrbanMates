"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { CiSearch } from "react-icons/ci";
import { cities } from "@/lib/constants/cities";
import { useRouter } from "next/navigation";
import Slider from "react-slick";
import debounce from "lodash/debounce";
import axios from "axios";
import PlacesAutocompleteHome from "@/components/ui/PlacesAutocompletehome";
import PostType from "./PostType";
import useIsMobile from "@/hooks/useIsMobile";

const Hero = () => {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<{
    address: string;
    lat: number;
    lng: number;
  } | null>(null);

  const handleQuery = debounce((e) => {
    setQuery(e.target.value);
  }, 500);

  const settings = {
    // dots: true,
    infinite: true,
    speed: 500,
    arrows: false,
    slidesToShow: 6,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 3,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4,
          initialSlide: 2,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
        },
      },
    ],
  };
  const router = useRouter();
  const [data] = useState([
    {
      id: 7,
      name: "Gurugram",
      image: "/cities/gurugram.png",
      location: "Gurugram",
    },
    {

      id: 8,
      name: "Noida",
      image: "/cities/noida.png",
      location: "Noida",
    },
    {
      id: 1,
      name: "Delhi",
      image: "/cities/delhi.svg",
      location: "Delhi",
    },
    {
      id: 2,
      name: "Mumbai",
      image: "/cities/mumbai.svg",
      location: "Mumbai",
    },
    {
      id: 3,
      name: "Bangalore",
      image: "/cities/bangalore.svg",
      location: "Bangalore",
    },
    {
      id: 4,
      name: "Pune",
      image: "/cities/pune.svg",
      location: "Pune",
    },
    {
      id: 5,
      name: "Kolkata",
      image: "/cities/kolkata.svg",
      location: "Kolkata",
    },
    {
      id: 6,
      name: "Goa",
      image: "/cities/goa.svg",
      location: "Goa",
    },
  ]);

  useEffect(() => {
    const fetchPlacesData = async (query: string) => {
      try {
        const response = await axios.get(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${query}&key=${process.env.NEXT_PUBLIC_GOOGLE_API_KEY}`
        );

        console.log("google response ", response);
      } catch (err) {
        console.log("error", err);
      }
    };
    if (query) {
      fetchPlacesData(query);
    }
  }, [query]);

  const isMobile = useIsMobile();

  return (
    <>
      <div
        className="flex px-4 sm:px-6 lg:px-8 py-0 flex-col items-center justify-center"
        style={{
          backgroundImage: `url(/images/jaal.svg)`,
          backgroundPosition: "center",
          backgroundRepeat: "repeat",
        }}
      >
        {/* <img
          src="/images/effect.svg"
          alt="hero"
          className="absolute scale-150 -top-20 left-0 z-20"
        /> */}
        <div className="flex flex-col items-center justify-center mt-5 lg:mt-20">
          <h1 className="text-3xl w-full lg:leading-16 leading-12 md:text-6xl text-center font-extrabold bg-gradient-to-r from-[#6535E4] to-[#B083F6] inline-block text-transparent bg-clip-text">
            Find Your Next Flatmate
          </h1>
          <p className="text-gray-800 font-semibold text-2xl md:text-5xl mt-4">
            the Easy Way
          </p>
          <p className="mt-7 lg:mt-10 px-5 text-center text-base md:text-xl">
            🏡 Verified Listings | 💬 In-App Chat | 👫 Roommate Matching
          </p>

          <div className="mx-auto w-[90%] py-6 md:py-14 relative lg:w-[700px] transition-all duration-300">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 text-[#7E59EF]">
              <CiSearch size={24} strokeWidth={0.5} />
            </div>
            <PlacesAutocompleteHome
              onSelectAddress={(address, latLng) => {
                setSelected({ address, lat: latLng.lat, lng: latLng.lng });
                const [last, ...add] = address.split(",").reverse();
                router.push(`/property?q=${add.reverse().join(",")}`);
              }}
            />
            {/* <input
              
              onChange={handleQuery}
              type="text"
              onKeyDownCapture={(e) => {
                if (e.key === "Enter") {
                  router.push(`/property?q=${query}`);
                }
              }}
              placeholder="Search City..."
              className="w-full p-4 pl-12 text-md font-light rounded-lg focus:ring-1 border outline-none ring-[#7E59EF] border-gray-300 placeholder:text-[#7E59EF] bg-white"
            /> */}
          </div>
        </div>
        {/* className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-10" */}
      </div>
      {isMobile && (
        <div className="lg:px-48 mt-0 mb-5 lg:mb-10 bg-white">
          <PostType />
        </div>
      )}
      <div className="pt-0 lg:mt-14 px-4 md:px-24 lg:px-48 z-20 relative">
        <div className="flex md:hidden items-center justify-center mb-6">
          <h2 className="text-xl md:text-[2.5rem] text-[#232957] text-center font-bold">
            Highlighted Cities
          </h2>
        </div>
        <Slider {...settings}>
          {data.map((item) => (
            <div
              onClick={() => router.push(`/property?q=${item.name}`)}
              key={item.id}
              className="px-2 pb-5 hover:cursor-pointer"
            >
              <div className="shadow-none md:shadow-lg bg-transparent md:bg-white rounded-lg">
                <div className="relative w-auto aspect-square md:aspect-auto rounded-full md:rounded-none overflow-hidden md:border-0 border border-gray-300 md:h-[110px] lg:h-[140px]">
                  <Image
                    src={item.image}
                    alt="hero"
                    fill
                    className="object-cover"
                  />
                </div>
                <p className="text-center text-xs md:text-sm font-semibold py-2.5 text-[#2B2939]">
                  {item.name}
                </p>
              </div>
            </div>
          ))}
        </Slider>
        <img
          src="/images/grid.svg"
          alt="hero"
          className="hidden md:block absolute -bottom-[20%] left-[8%] -z-10"
        />
      </div>
      {!isMobile && (
        <div className="lg:px-48 mt-0 mb-5 lg:mb-10 bg-white">
          <PostType />
        </div>
      )}
    </>
  );
};

export default Hero;
