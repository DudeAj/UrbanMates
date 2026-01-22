"use client";
import React from "react";
import { IoClose } from "react-icons/io5";
import RangeSlider from "react-range-slider-input";
import "react-range-slider-input/dist/style.css";

interface IProps {
  min: number;
  max: number;
  value: [number, number];
  step?: number;
  onChange: (value: [number, number]) => void;
}

const formatBudget = (val: number) => {
  if (val >= 1000) {
    return `₹${Math.round(val / 1000)}K`;
  }
  return `₹${val}`;
};

const DualRangeSlider: React.FC<IProps> = ({
  min,
  max,
  value,
  step = 500,
  onChange,
}) => {
  return (
    <div className="w-full py-2.5">
      <RangeSlider
        min={min}
        max={max}
        value={value}
        className="custom-range"
        step={step ?? 500}
        onInput={(val) => onChange(val as [number, number])}
      />

      <div className="px-3 cursor-pointer flex items-center gap-5 w-fit mt-5 text-[10px] py-1 bg-[#7065F0] text-white rounded">
        Budget {formatBudget(value[0])} - {formatBudget(value[1])}
        <span
          onClick={(e) => {
            e.stopPropagation();
            onChange([min, max]);
          }}
        >
          <IoClose size={18} />
        </span>
      </div>
    </div>
  );
};

export default DualRangeSlider;
