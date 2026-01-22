import React, { useState } from "react";
import { FaStar } from "react-icons/fa";
import { IoIosArrowRoundForward } from "react-icons/io";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Slider from "react-slick";
import Heading from "../ui/Heading";

const TestimonialsItem = ({ item }: { item: any }) => {
  return (
    <div className="rounded-lg justify-center py-10 pb-0 flex flex-col md:flex-row">
      <div className="mx-auto relative z-10 w-11/12 rounded-lg bg-white md:w-[30%] flex shadow items-center justify-center px-0 md:px-5">
        <div className="w-full pl-3 relative flex flex-col gap-3 md:gap-0 justify-between h-full py-4 md:py-5">
          <div className="pt-0 lg:pt-10 ">
            <p className="font-semibold text-center md:text-left text-xl lg:text-3xl">
              {item.name}
            </p>
            <p className="font-thin text-base text-center md:text-left mt-2">
              {item.designation}, {item.location}
            </p>
          </div>
          <div className="flex justify-center md:justify-start gap-2">
            {Array.from({ length: item.rating }, (_, index) => (
              <FaStar key={index} size={16} className="text-[#ffc107]" />
            ))}
          </div>
          <img
            className="absolute w-[40%] lg:w-[75%] left-0 bottom-4"
            src="./images/icon.svg"
            alt="icon"
          />
        </div>
        <div className="md:py-5 w-full md:w-1/4 flex md:block justify-center aspect-square">
          <div className="relative flex items-center rounded-sm w-[70%] h-auto  md:w-[180px] left-0">
            <img
              src={item.image}
              alt={item.name}
              className="w-full pl-2 static h-auto md:h-[200px] object-contain"
            />
          </div>
        </div>
      </div>
      <div className="w-full bg-[#f9f6ff] text-sm pt-15 pb-5 md:pb-0 md:pt-0 ml-0 md:ml-20 -mt-10 md:mt-0 md:w-1/2 lg:text-2xl font-normal flex flex-col justify-center px-6 md:px-10 pr-6 md:pr-30">
        {item.description}
        <div className="md:flex hidden gap-2">
          <IoIosArrowRoundForward className="text-4xl" />
          <IoIosArrowRoundForward className="text-4xl" />
        </div>
      </div>
    </div>
  );
};

const Testimonials = () => {
  const settings = {
    dots: true,
    infinite: true,
    // autoplay: true,
    autoplaySpeed: 4000,
    speed: 500,
    arrows: false,
    slidesToShow: 1,
    slidesToScroll: 1,
  };
  const [testimonials, setTestimonials] = useState<any[]>([
    {
      id: 1,
      name: "Priya Sharma",
      designation: "Student",
      location: "Delhi",
      rating: 4,
      image: "/images/priya.png",
      description:
        "FlatShareKaro made finding a safe girls’ flat near campus easy, quick, and stress-free.",
    },
    {
      id: 2,
      name: "Rahul Khanna",
      designation: "Software Engineer",
      location: "Bangalore",
      rating: 5,
      image: "/images/rahul.png",
      description:
        "No brokers, no hidden costs. I found my perfect roommate within days using FlatShareKaro.",
    },
    {
      id: 3,
      name: "Aditi Mehta",
      designation: "Graphics Designer",
      location: "Mumbai",
      rating: 4,
      image: "/images/aditi.png",
      description:
        "Verified listings and roommate profiles gave me confidence. Much better than random Facebook housing groups.",
    },
    {
      id: 4,
      name: "Arjun Patel",
      designation: "IT Professional",
      location: "Hyderabad",
      rating: 5,
      image: "/images/arjun.png",
      description:
        "Scheduling flat visits and chatting with roommates directly was simple. FlatShareKaro saved me so much hassle.",
    },
  ]);
  return (
    <div className="bg-white md:bg-[#f9f6ff] mt-5 md:mt-10 py-2 md:py-20 md:pt-14 pt-4">
      <div
        className=""
        style={{
          background: "url('/images/testimonials-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <Heading title="What Our Customer are Says?" />
        <div className="gap-5 mt-0 md:mt-10 justify-center px-4 lg:px-[250px]">
          <Slider {...settings}>
            {testimonials.map((item, index) => {
              return <TestimonialsItem key={index} item={item} />;
            })}
          </Slider>
        </div>
      </div>
    </div>
  );
};

export default Testimonials;
