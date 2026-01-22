import React from "react";

const RoomFormHeader = ({
  title,
  description,
  image,
}: {
  title: string;
  description: string;
  image: string;
}) => {
  return (
    <div>
      <h2 className="text-xl md:text-2xl lg:text-3xl font-semibold">{title}</h2>
      <p className="text-sm text-gray-500 mt-3">{description}</p>
      <div className="flex h-40 mt-4 md:h-72 justify-center items-center">
        <img className="h-full object-cover" src={image} alt="" />
      </div>
    </div>
  );
};

export default RoomFormHeader;
