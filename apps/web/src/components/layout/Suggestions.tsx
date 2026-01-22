import axios from "axios";
import React, { useEffect, useState } from "react";
import usePlacesAutocomplete from "use-places-autocomplete";
import { useRouter } from "next/navigation";
import Slider from "react-slick";

const Suggestions = () => {
  const [selectedCity, setSelectedCity] = useState<string>("Delhi");
  const [cities, setCities] = useState<string[]>([
    "Delhi",
    "Noida",
    "Gurugram",
    "Mumbai",
    "Bangalore",
    "Hyderabad",
    "Chennai",
    "Kolkata",
    "Pune",
    "Jaipur",
    "Delhi",
    "Noida",
    "Gurugram",
    "Mumbai",
    "Bangalore",
    "Hyderabad",
    "Chennai",
    "Kolkata",
    "Pune",
    "Jaipur",
  ]);

  const router = useRouter();

  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      // Optional: restrict to a country
      componentRestrictions: {
        country: "in",
      },
    },
    debounce: 300,
  });

  const handleSearchInCity = async (city: string) => {
    clearSuggestions();
    setValue(city);
    // const res = await axios.get(
    //   `https://maps.googleapis.com/maps/api/place/textsearch/json?query=neighborhoods+in+${city}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
    // );
    // const data = res.data;
    // console.log(data.results);
  };

  const settings = {
    // dots: true,
    infinite: true,
    speed: 500,
    arrows: false,
    slidesToShow: 7,
    slidesToScroll: 4,
    // autoplay: true,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 3,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 2,
          initialSlide: 2,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
        },
      },
    ],
  };

  useEffect(() => {
    handleSearchInCity("Delhi");
  }, []);
  return (
    <div className="bg-white pt-10 lg:py-20">
      <h2 className="text-2xl font-bold text-center">Search Flatmate</h2>
      <p className="text-center text-gray-500 mt-5">
        Here are some resources specific to major Indian cities
      </p>
      <div className="w-full px-2 md:px-20 lg:px-48 mt-10">
        <Slider {...settings}>
          {cities.map((item) => {
            return (
              <div className="px-2 mx-auto">
                <button
                  key={item}
                  className={`w-full lg:w-full px-4 py-2 rounded-sm overflow-hidden ${
                    selectedCity === item
                      ? "bg-[#7E59EF] text-white"
                      : "bg-gray-100"
                  }`}
                  onClick={() => {
                    setSelectedCity(item);
                    handleSearchInCity(item);
                  }}
                >
                  {item}
                </button>
              </div>
            );
          })}
        </Slider>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-3 px-4 md:px-24 lg:px-48 mt-10">
        {data.map((item) => {
          return (
            <p
              key={item.description}
              className="w-full hover:cursor-pointer"
              onClick={() => {
                router.push(`/property?q=${item.description.split(",")[0]}`);
              }}
            >
              Flatmate in {item.description.split(",")[0]}
            </p>
          );
        })}
      </div>
      <div className="text-center mt-10 mb-5 lg:mt-20 text-xl lg:text-[2.5rem] font-semibold w-[80%] mx-auto text-[#B6B6B6]">
        {/* <p>India’s First Flatsharing App for Instant</p> */}
        <p className="text-base lg:text-3xl font-normal mt-3">
          Roommate Matches & Hassle-Free Living! 🏠✨
        </p>
      </div>
    </div>
  );
};

export default Suggestions;
