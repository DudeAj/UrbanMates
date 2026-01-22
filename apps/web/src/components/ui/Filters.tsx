"use client";

import React, { useEffect, useState } from "react";
import { CiBoxList } from "react-icons/ci";
import {
  MdOutlineSearch,
  MdOutlineBed,
  MdOutlineFilterList,
} from "react-icons/md";
import { GrGroup } from "react-icons/gr";
import { useRouter } from "next/navigation";
import Input from "./Input";
import {
  FURNISHED,
  FURNISHED_TYPE,
  GENDER,
  GENDER_TYPE,
  ROOM_TYPE,
} from "@/constant";
import { IFilters } from "@/types";
import debounce from "lodash/debounce";
import { IoClose } from "react-icons/io5";
import Button from "./Button";
import Progress from "./Progress";

interface IProps {
  filters: IFilters;
  setFilters: React.Dispatch<React.SetStateAction<any>>;
}

interface FilterOptions {
  id: number;
  title: string;
  icon: React.ReactNode;
  active: boolean;
  value: ROOM_TYPE;
}

export type IAdditionalFilters = Omit<
  IFilters,
  "page" | "limit" | "city" | "roomType"
>;

const Filters: React.FC<IProps> = ({ filters, setFilters }) => {
  const router = useRouter();
  const [openFilter, setOpenFilter] = useState(false);
  const filterRef = React.useRef<HTMLDivElement>(null);
  const [additionalFilters, setAdditionalFilters] =
    useState<IAdditionalFilters>({
      furnished: "",
      gender: GENDER.MALE,
      minRent: 0,
      maxRent: 100000,
    });
  const [value, setValue] = useState<[number, number]>([
    additionalFilters?.minRent || 0,
    additionalFilters?.maxRent || 100000,
  ]);
  const [filtersOptions, setFiltersOptions] = useState<FilterOptions[]>([
    {
      id: 1,
      title: "All",
      icon: <CiBoxList className="text-xl" />,
      active: true,
      value: ROOM_TYPE.ALL,
    },
    {
      id: 2,
      title: "Rooms",
      icon: <MdOutlineBed className="text-xl" />,
      active: false,
      value: ROOM_TYPE.ROOM,
    },
    {
      id: 3,
      title: "Roommate",
      icon: <GrGroup className="text-xl" />,
      active: false,
      value: ROOM_TYPE.ROOMMATE,
    },
    // {
    //   id: 4,
    //   title: "PG",
    //   icon: <RiHotelLine className="text-xl" />,
    //   active: false,
    //   value: ROOM_TYPE.PG,
    // },
  ]);

  const handleMenu = (item: FilterOptions) => {
    const modifiedItems = filtersOptions.map((it) => ({
      ...it,
      active: it.id === item.id,
    }));

    setFilters({
      ...filters,
      roomType: item.value,
    });
    setFiltersOptions(modifiedItems);
  };

  const handleSearchFilter = debounce(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setFilters((prev: FilterOptions) => ({ ...prev, city: e.target.value }));
    },
    500
  );

  const handleResetFilters = () => {
    setAdditionalFilters({
      furnished: "",
      gender: GENDER.MALE,
      minRent: 0,
      maxRent: 100000,
    });
    setValue([0, 100000]);
    setFilters({
      ...filters,
      furnished: "",
      gender: GENDER.MALE,
      minRent: 0,
      maxRent: 100000,
    });
    setOpenFilter(false);
  };

  const handleAdditionalFilters = () => {
    setFilters({
      ...filters,
      ...additionalFilters,
    });
    setOpenFilter(false);
  };

  useEffect(() => {
    const currentElement = filterRef?.current;
    if (!currentElement) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (currentElement && !currentElement.contains(event.target as Node)) {
        setOpenFilter(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleFurnishedType = (item: FURNISHED) => {
    //if any furshed type is already selected then remove the key from additionalFilters
    const newfilters = { ...additionalFilters };
    if (newfilters.furnished === item) {
      newfilters.furnished = "";
    } else {
      newfilters.furnished = item;
    }
    setAdditionalFilters(newfilters);

  }

  return (
    <div className="px-4 md:px-8 lg:px-48 py-2.5 flex flex-col md:flex-row items-center justify-between gap-5 lg:gap-10 border-gray-300 mb-5">
      <Input
        type="text"
        name="city"
        label=""
        defaultValue={filters.city}
        // value={filters.city}
        onChange={handleSearchFilter}
        onKeyDownCapture={(e) => {
          if (e.key === "Enter") {
            const value = (e.target as HTMLInputElement).value;
            router.push("?q=" + value);
          }
        }}
        endIcon={<MdOutlineSearch className="text-xl text-gray-500" />}
        className=" w-full py-2.5 outline-none rounded"
        placeholder="Search..."
      />
      <div className="w-full relative justify-between flex gap-5 items-center">
        <div className="border w-full rounded border-[#E0DEF7] bg-[#E0DEF750] py-1 px-1">
          <div className="flex justify-around items-center gap-2">
            {filtersOptions.map((item) => {
              return (
                <div
                  key={item.id}
                  onClick={() => handleMenu(item)}
                  className={`flex items-center justify-center px-3 py-1.5 hover:cursor-pointer text-[#100A5550] ${item.active ? "bg-white text-[#7065F0]" : ""
                    } rounded w-full min-w-auto md:min-w-30 gap-1`}
                >
                  {item.icon}{" "}
                  <span className="hidden md:block">{item.title}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div
          onClick={() => setOpenFilter((prev) => !prev)}
          role="button"
          className="border w-auto hover:border-[#7065F0] cursor-pointer flex items-center gap-2 rounded text-[#100A5550] border-[#E0DEF7] bg-[#E0DEF750] py-2 md:py-2.5 px-3"
        >
          Filter <MdOutlineFilterList color="#7065F0" size={24} />
        </div>
        <div
          ref={filterRef}
          className={`${openFilter ? "block" : "hidden"
            } absolute top-13 right-0 px-4 py-4 z-50 w-10/12 md:w-[430px] border rounded border-gray-300 bg-white`}
        >
          <div className="flex justify-between items-center">
            <p className="text-base font-semibold text-[#1C1C28]">Filter</p>
            <span
              className="cursor-pointer hover:rounded-full hover:bg-gray-100 rounded-full"
              onClick={() => setOpenFilter((prev) => !prev)}
            >
              <IoClose size={20} />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs text-[#8F90A6]">Looking For</p>
            <div className="flex gap-1 lg:gap-5 mt-1">
              {GENDER_TYPE.map((item) => {
                return (
                  <div
                    key={item.value}
                    onClick={() => {
                      setAdditionalFilters({
                        ...additionalFilters,
                        gender: item.value.toString(),
                      });
                    }}
                    className={`flex text-xs items-center border border-[#E0DEF7] justify-center px-2 py-1.5 hover:cursor-pointer text-[#100A5550] ${additionalFilters.gender === item.value.toString()
                      ? "bg-[#7065F0] text-white"
                      : "text-[#100A5550]"
                      } rounded w-full  gap-1`}
                  >
                    <span className="">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4">
            <p className="text-xs text-[#8F90A6]">Budget</p>
            <div className="flex gap-5 mt-1">
              <Progress
                min={0}
                max={100000}
                value={value}
                onChange={([min, max]) => {
                  setValue([min, max]);
                  setAdditionalFilters({
                    ...additionalFilters,
                    minRent: min,
                    maxRent: max,
                  });
                }}
              />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-xs text-[#8F90A6]">Furnishing Type</p>
            <div className="flex gap-1 lg:gap-5 mt-1">
              {FURNISHED_TYPE.map((item) => {
                return (
                  <div
                    key={item.value}
                    onClick={() => handleFurnishedType(item.value)}
                    className={`flex text-xs items-center border border-[#E0DEF7] justify-center px-2 py-1.5 hover:cursor-pointer text-[#100A5550] ${additionalFilters.furnished === item.value.toString()
                      ? "bg-[#7065F0] text-white"
                      : "text-[#100A5550]"
                      } rounded w-full min-w-auto  gap-1`}
                  >
                    <span className="">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4 flex gap-5">
            <Button className="w-full" onClick={handleAdditionalFilters}>
              Apply filter
            </Button>
            <Button
              className="w-full"
              bgColor="transparent"
              textColor="#7065F0"
              onClick={handleResetFilters}
            >
              Reset filter
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;
