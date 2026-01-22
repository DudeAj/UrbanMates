import React from "react";

const Amenities = ({
  options,
  value,
  onChange,
  disabled,
  label = "Amenities",
  cols = 9,
}: {
  label?: string;
  options: { text: string; image: string }[];
  value: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
  cols?: number;
}) => {
  return (
    <div>
      {label && <label className="w-full text-sm">{label}</label>}
      <div
        className={`grid md:flex grid-cols-4 md:grid-cols-3 md:flex-wrap mt-1 p-1 items-center gap-2.5`}
      >
        {options.map((option) => {
          return (
            <div
              onClick={() => !disabled && onChange(option.text)}
              key={option.text}
              className={`flex flex-col items-center ${
                disabled ? "cursor-not-allowed opacity-50" : ""
              }`}
            >
              <div
                className={`bg-white hover:cursor-pointer ${
                  value.includes(option.text)
                    ? "border-2 border-[#7065F0]"
                    : "border-2 border-transparent hover:border-gray-200"
                } overflow-hidden shadow w-18 md:min-w-32 aspect-square rounded `}
              >
                <img
                  className="w-full p-2 h-full object-contain"
                  src={option.image}
                  alt=""
                />
              </div>
              <p
                className={`${
                  value.includes(option.text)
                    ? "text-[#7065F0] rounded bg-white"
                    : ""
                } px-2 py-2 w-full text-center cursor-pointer text-xs md:text-sm`}
              >
                {option.text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Amenities;
