const ListingSkeleton = () => {
  return (
    <div className="w-full animate-pulse shadow-[0px_4px_25px_0px_#D9D9D9] p-4 rounded-md">
      <div className="flex mb-3 w-full">
        <div className="w-32 h-24 bg-gray-300 rounded overflow-hidden"></div>

        <div className="pl-3 w-full">
          <div className="flex w-full justify-between items-center">
            <div className="h-4 bg-gray-300 rounded w-1/3"></div>
            <div className="h-6 w-6 bg-gray-300 rounded-full"></div>
          </div>

          <div className="flex w-full text-gray-400 gap-1 mt-2 items-center">
            <div className="h-4 bg-gray-300 w-4 rounded"></div>
            <div className="h-4 bg-gray-300 w-1/2 rounded"></div>
          </div>

          <div className="flex w-full justify-between items-center mt-4">
            <div>
              <div className="h-3 w-10 bg-gray-300 rounded mb-1"></div>
              <div className="h-4 w-16 bg-gray-300 rounded"></div>
            </div>
            <div>
              <div className="h-3 w-14 bg-gray-300 rounded mb-1"></div>
              <div className="h-4 w-20 bg-gray-300 rounded"></div>
            </div>
            <div>
              <div className="h-3 w-14 bg-gray-300 rounded mb-1"></div>
              <div className="h-4 w-20 bg-gray-300 rounded"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center w-full justify-between border-[#CFCFCF] border-t border-dashed pt-3">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 bg-gray-300 rounded"></div>
          <div className="h-4 w-24 bg-gray-300 rounded"></div>
        </div>
        <div className="h-4 w-32 bg-gray-300 rounded"></div>
        <div className="flex gap-2">
          <div className="h-8 w-8 bg-gray-300 rounded"></div>
          <div className="h-8 w-8 bg-gray-300 rounded"></div>
        </div>
      </div>
    </div>
  );
};

export default ListingSkeleton;
