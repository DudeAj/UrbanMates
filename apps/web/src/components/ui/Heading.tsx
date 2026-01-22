import React from "react";

const Heading = ({
  title,
  description,
}: {
  title: string;
  description?: string;
}) => {
  return (
    <>
      <h2 className="text-xl md:text-[2.5rem] text-[#232957] font-bold  text-center">
        {title}
      </h2>
      {description && (
        <p className="text-sm lg:text-lg text-[#6F7A86] mx-auto w-full font-light lg:w-1/2 text-center mt-4 lg:mt-2">
          {description}
        </p>
      )}
    </>
  );
};

export default Heading;
