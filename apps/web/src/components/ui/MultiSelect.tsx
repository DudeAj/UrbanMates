import React from "react";

const MultiSelect = ({
  label,
  name,
  options,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
}) => {
  return (
    <div>
      <label className="w-full text-sm" htmlFor={name}>
        {label}
      </label>
      <div
        id={name}
        className="flex mt-1 gap-5 flex-wrap py-1.5 w-full items-center"
      >
        {options.map((option) => {
          return (
            <div
              key={option}
              onClick={() => value.includes(option) ? onChange(value.filter((v) => v !== option)) : onChange([...value, option])}
              className={`${
                value.includes(option)
                  ? "bg-[#7065F0] text-white"
                  : "bg-gray-100"
              } px-4 md:px-8 py-2 md:py-3 text-center w-auto capitalize cursor-pointer text-sm rounded`}
            >
              {option}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MultiSelect;
