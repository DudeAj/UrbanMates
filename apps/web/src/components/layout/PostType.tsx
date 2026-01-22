import React from "react";
import { usePostStore } from "@/store/postStore";
import { IoAdd } from "react-icons/io5";
import Heading from "../ui/Heading";

const PostType = () => {
  const { posts, handleSelect } = usePostStore();
  return (
    <div className="w-full bg-white p-4 md:p-8 rounded">
      <Heading
        title="Post Your Requirement"
        description="Easily find the ideal room or roommate. Share your requirements and get
        matched instantly."
      />
      <div className="grid grid-cols-2 gap-2 md:gap-10 lg:min-h-[250px] px-0 md:px-3 mt-6 md:mt-20">
        {posts.map((item) => {
          return (
            <div
              onClick={() => handleSelect(item)}
              key={item.id}
              style={{
                borderColor: item.color,
              }}
              className={`w-full cursor-pointer hover:cursor-pointer transition-all relative rounded-lg flex md:flex-row flex-col-reverse ${item.bg} p-3 md:p-5`}
            >
              <div className="w-full flex flex-col md:items-start gap-2 md:gap-5 py-2 lg:py-8">
                <p className="w-full font-semibold text-left text-lg md:text-2xl">
                  {item.title} <br />
                  <span className="text-sm text-black/50">
                    {item.description}
                  </span>
                </p>
                <button
                  style={{
                    color: item.color,
                  }}
                  className="group font-semibold hover:cursor-pointer flex items-center gap-2"
                >
                  Add Details
                  <span
                    style={{
                      backgroundColor: item.color,
                    }}
                    className="p-0.5 rounded"
                  >
                    <IoAdd size={16} color="#fff" />
                  </span>
                  {/* <span className="relative inline-block w-6 h-7 overflow-hidden">
                    <IoIosArrowRoundForward className="absolute top-0 left-0 text-3xl transition-all duration-300 group-hover:translate-x-6 group-hover:opacity-0" />
                    <IoIosArrowRoundForward className="absolute top-0 -left-6 text-3xl transition-all duration-300 group-hover:translate-x-6 group-hover:opacity-100" />
                  </span> */}
                </button>
              </div>
              <img
                className="w-full h-[100px] md:h-[150] lg:h-[200px] object-contain"
                src={item.image}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PostType;
