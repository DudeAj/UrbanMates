import React from "react";
import MessageItem from "./MessageItem";
import { IConversations } from "@/lib/db/models/Conversation";
import { User } from "@/lib/types/user";
import { IConversation } from "@/store/conversationStore";

interface IProps {
  onSelectChat: React.Dispatch<React.SetStateAction<User | null>>;
  socket: any;
  currentChat: User | null;
  currentUserId: string;
  onlineUsers: Set<string>;
  conversations: IConversation[];
  setSelectedConversation: React.Dispatch<
    React.SetStateAction<IConversation | null>
  >;
}

const List: React.FC<IProps> = ({
  currentChat,
  onSelectChat,
  conversations,
  setSelectedConversation,
  onlineUsers,
}) => {
  const [query, setQuery] = React.useState("");
  const filteredConversations = conversations.filter((con) => {
    return con.participants.some((participant) =>
      participant.name.toLowerCase().includes(query.toLowerCase())
    );
  });
  return (
    <div
      className={`border border-gray-300 overflow-hidden w-full lg:w-[30%] h-full ${
        currentChat ? "hidden lg:block " : ""
      }`}
    >
      <div className="flex items-center h-20 gap-2 border-b p-5 border-gray-200">
        <p className="font-semibold text-xl">Messages</p>
        {/* <span className="text-xs rounded-full bg-[#7E59EF] text-white px-2">
          20
        </span> */}
      </div>
      <div className="py-5">
        <div className="px-5">
          <input
            className="w-full bg-[#F3F3F3] p-3 mb-5 px-4 text-sm rounded-xl outline-0"
            type="text"
            placeholder="Search Message"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="overflow-y-auto h-[64vh] lg:h-[66vh] px-5">
          {filteredConversations?.map((con) => {
            return (
              <MessageItem
                key={con._id}
                conversation={con}
                onSelectChat={onSelectChat}
                setSelectedConversation={setSelectedConversation}
                onlineUsers={onlineUsers}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default List;
