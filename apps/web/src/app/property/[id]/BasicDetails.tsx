import React from "react";
import Pictures from "./Pictures";
import MultiSelect from "@/components/ui/MultiSelect";
import Amenities from "@/components/ui/Amenities";
import { HiOutlineExclamationCircle } from "react-icons/hi";
import { FaTransgender } from "react-icons/fa";
import { LuSofa } from "react-icons/lu";
import { TbHomeSearch } from "react-icons/tb";
import Button from "@/components/ui/Button";
import { IoLocationOutline } from "react-icons/io5";
import Report from "@/components/modal/Report";
import {
  AMENITIES,
  GENDER_TYPE,
  OCCUPANCY_OPTIONS,
  HIGHLIGHTS,
  preferences,
} from "@/constant";
import { useParams } from "next/navigation";
import { useUserQueries } from "@/store/userStore";
import { useProperty } from "@/store/propertyStore";
import { usePostStore } from "@/store/postStore";
import Modal from "@/components/ui/Modal";

const BasicDetails = () => {
  const params = useParams();
  const { currentUser } = useUserQueries();
  const { reportModal, setReportModal } = usePostStore();
  const propertyId = params?.id as string;

  const { data: currentProperty, isLoading, error } = useProperty(propertyId);

  if (isLoading) {
    return <div>Loading details...</div>;
  }

  if (error) {
    return <div>Error loading details: {error.message}</div>;
  }

  if (!currentProperty) {
    return <div>No details available.</div>;
  }

  const gender = GENDER_TYPE.find(
    (item) => item.value == currentProperty?.user?.gender
  )?.label;
  const basics = [
    {
      name: "Gender",
      value: gender,
    },
    {
      name: "Approx Rent",
      value: "₹" + currentProperty?.rent,
    },
    {
      name: "Occupancy",
      value: OCCUPANCY_OPTIONS.find(
        (item) => String(item.value) == currentProperty?.occupancy
      )?.label,
    },
    {
      name: "Looking for",
      value: GENDER_TYPE.find(
        (item) => String(item.value) == currentProperty?.gender
      )?.label,
    },
  ];

  const selectedPreferences = preferences.filter((pref) =>
    currentProperty?.user?.preferences?.includes(pref?.text)
  );
  const selectedAmenities = AMENITIES.filter((ame) =>
    currentProperty?.amenities?.includes(ame?.text)
  );

  const handleReport = () => {
    setReportModal(true);
  };

  return (
    <div className="col-span-4 lg:col-span-3 p-0 lg:p-6 lg:shadow-[0_1px_2px_0_rgba(60,64,67,0.3),_0_1px_3px_1px_rgba(60,64,67,0.15)] rounded order-1 md:order-1 mb-16">
      <Report
        isOpen={reportModal}
        onClose={() => setReportModal(false)}
        propertyId={propertyId}
      />
      <div className="col-span-3">
        <div className="rounded border-gray-300 flex flex-col">
          <div className="md:order-1 order-3">
            <p className="font-semibold text-sm mt-5 md:mt-0">Basic Details</p>
            <div className="grid-cols-5 gap-20 my-10 hidden md:grid">
              {basics.map((item, index) => (
                <div className="col-span-1" key={index}>
                  <p className="text-xs text-gray-400">{item.name}</p>
                  <p>{item.value}</p>
                </div>
              ))}
            </div>
            <div className="grid-cols-3 gap-1 my-4 grid md:hidden">
              <div className="col-span-1 bg-[#FFEFB8] flex gap-2 py-3 justify-evenly items-center w-full p-1 rounded">
                <FaTransgender color="#7E6200" size={28} />
                <div className="text-[#7E6200]">
                  <p className="text-xs">Gender</p>
                  <p className="text-sm">{gender}</p>
                </div>
              </div>
              <div className="col-span-1 bg-[#D2EBFF] flex gap-1 py-3 justify-evenly items-center w-full p-1 rounded">
                <LuSofa color="#2578BA" size={32} />
                <div className="text-[#2578BA]">
                  <p className="text-xs">Occupancy</p>
                  <p className="text-sm">{gender}</p>
                </div>
              </div>
              <div className="col-span-1 bg-[#DBFFC6] flex gap-1 py-3 justify-evenly items-center w-full p-1 rounded">
                <TbHomeSearch color="#429213" size={28} />
                <div className="text-[#429213]">
                  <p className="text-xs">Looking for</p>
                  <p className="text-sm">{gender}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="md:order-2 order-2 mt-5 md:mt-0 flex gap-1 justify-between pb-5 md:pb-10 border-dashed border-gray-300 border-b">
            <div className="">
              <p className="font-semibold text-sm">Location Address</p>
              <p className="mt-2 text-violet-700 text-sm flex gap-1 items-center">
                <IoLocationOutline size={15} />
                {currentProperty?.location || "Not specified"}
              </p>
            </div>
            <div className="block lg:hidden">
              <p className="text-gray-500 font-semibold text-sm">Rent</p>
              <p className="mt-2 black text-sm">
                {"₹" + currentProperty?.rent}
              </p>
            </div>
          </div>
          {currentProperty?.images?.length ? (
            <Pictures
              images={currentProperty?.images || []}
              isExpanded
              title="Pictures"
              isModal
            />
          ) : null}
          {selectedPreferences?.length > 0 ? (
            <div className="border-b order-5 border-dashed py-5 md:py-10 border-gray-300">
              <Amenities
                label="Preferences"
                cols={5}
                options={selectedPreferences}
                value={[]}
                onChange={() => {}}
              />
            </div>
          ) : null}
          {selectedAmenities?.length > 0 && (
            <div className="border-b order-6 border-dashed border-gray-300 py-5 md:py-10">
              <Amenities
                cols={5}
                options={selectedAmenities}
                value={[]}
                onChange={() => {}}
              />
            </div>
          )}
          {currentProperty?.highlights?.length && (
            <div className="border-b order-7 border-dashed border-gray-300 py-5 md:py-10">
              <MultiSelect
                name="highlights"
                label="Highlights"
                options={currentProperty?.highlights || []}
                value={[]}
                onChange={() => {}}
              />
            </div>
          )}
          <div className="border-b order-4 md:order-8 border-dashed border-gray-300 py-5 md:py-10">
            <p className="font-semibold text-sm">Description</p>
            {currentProperty?.description ? (
              <p className="mt-2 text-gray-500 text-sm">
                {currentProperty?.description}
              </p>
            ) : (
              <p className="mt-4 text-xs flex items-center gap-2 text-yellow-600 bg-yellow-50 p-3 rounded">
                <HiOutlineExclamationCircle size={15} />
                You must be a premium user to view the description.
              </p>
            )}
          </div>
          <div className="flex order-8 justify-start gap-3 items-center py-8 md:pb-20 lg:py-10">
            <p className="font-semibold text-sm text-gray-400">
              Found wrong information?
            </p>
            <Button
              onClick={handleReport}
              className="bg-gray-400 text-black cursor-pointer"
            >
              Report Listing
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasicDetails;
