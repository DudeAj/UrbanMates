const ChatItem = ({ image, message, sender, mine, time }: any) => {
  return (
    <div>
      <div
        className="flex items-center gap-2 mt-4"
        style={{
          flexDirection: mine ? "row-reverse" : "row",
        }}
      >
        <div className="w-8 h-8 rounded-lg border overflow-hidden">
          <img src={image} className="h-full w-full object-cover" />
        </div>
        <p 
        style={{backgroundColor: mine ? "#7E59EF" : "#E5E7EB" ,color: mine ? "#fff" : "#000" }} className="max-w-1/2 relative text-xs px-4 py-2 rounded-lg">
          {message}
          {/* <span
            style={{ left: mine ? 0 : ""}}
            className={`text-[8px] z-10 -bottom-3 absolute text-gray-500`}
          >
            {time}
          </span> */}
        </p>
      </div>
    </div>
  );
};

export default ChatItem;
