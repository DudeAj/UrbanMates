import { IConversations } from "@/lib/db/models/Conversation";
import { User } from "@/lib/types/user";
import { useUserQueries } from "@/store/userStore";
import { IUser } from "@/types/chat";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";
import { GoDotFill } from "react-icons/go";
import TimeAgo from "javascript-time-ago";
import en from "javascript-time-ago/locale/en";
import { IConversation } from "@/store/conversationStore";

interface IProps {
  conversation: IConversation;
  onSelectChat: React.Dispatch<React.SetStateAction<User | null>>;
  setSelectedConversation: React.Dispatch<
    React.SetStateAction<IConversation | null>
  >;
  onlineUsers: Set<string>;
}
TimeAgo.addDefaultLocale(en);

const MessageItem: React.FC<IProps> = ({
  conversation,
  onSelectChat,
  setSelectedConversation,
  onlineUsers,
}) => {
  const router = useRouter();
  const { currentUser } = useUserQueries();
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");
  const currentChatUser = conversation.participants.find(
    (item) => item._id !== currentUser?._id
  );
  const isOnline = onlineUsers.has(currentChatUser?._id || "");

  // Create formatter (English).
  const timeAgo = new TimeAgo("en-US");

  const handleChatSelect = () => {
    setSelectedConversation(conversation);
    onSelectChat(currentChatUser as User);
    router.push(`/chat?userId=${currentChatUser?._id}&chat=true`);
  };
  return (
    <div
      className={`flex hover:bg-[#F6F6FE] rounded-xl py-1 hover:cursor-pointer pr-2 items-center gap-2 mb-1 ${
        currentChatUser?._id === userId ? "bg-[#F6F6FE]" : ""
      }`}
      onClick={handleChatSelect}
    >
      <div className="flex items-center gap-2 w-full border-gray-200">
        <div className="w-16 h-16 p-2 relative">
          <img
            className={`w-full rounded-lg ${
              isOnline ? "border-green-500" : "border-gray-300"
            } h-full object-cover`}
            src={currentChatUser?.image || "/images/avatar.png"}
            alt="add room"
          />
          {isOnline && (
            <span className="absolute top-1 right-1 w-4 h-4 border-3 border-white rounded-full bg-[#008000]">
              {/* <GoDotFill size={16} color="#008000" /> */}
            </span>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <p className="text-md font-semibold flex gap-1 items-center">
              {currentChatUser?.name}{" "}
              {conversation?.otherPersonMessageCount &&
              conversation?.otherPersonMessageCount - 3 > 0 ? (
                <span className="text-[10px] w-4 h-4 rounded-full flex items-center justify-center bg-gray-200 text-[#7065F0] font-bold aspect-square">
                  {conversation?.otherPersonMessageCount - 3}
                </span>
              ) : null}
            </p>

            <p className="text-[10px] text-gray-400">
              {conversation?.latestMessage?.createdAt &&
                timeAgo.format(
                  new Date(conversation?.latestMessage?.createdAt),
                  "mini"
                )}
            </p>
          </div>
          <div className="text-xs mt-1 text-gray-400 truncate">
            {conversation?.propertyId?.location
              ?.split(" ")
              .slice(0, 3)
              .join(" ") + "..." || ""}
            {/* {conversation?.latestMessage?.content?. */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
