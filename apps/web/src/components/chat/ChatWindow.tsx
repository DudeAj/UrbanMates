import React, { useEffect, useRef, useState } from "react";
import { IMessage, IUser } from "@/types/chat";
import { GoDotFill } from "react-icons/go";
import ChatArea from "./ChatArea";
import ChatInput from "./ChatInput";
import { MessageStatus } from "@/lib/db/models/Message";
import { User } from "@/lib/types/user";
import { useRouter } from "next/navigation";
import { IoMdMore } from "react-icons/io";
import { AiOutlineDelete } from "react-icons/ai";
import { MdBlock } from "react-icons/md";
import toast from "react-hot-toast";
import axios from "axios";
import { IConversation } from "@/store/conversationStore";

interface ChatWindowProps {
  selectedConversation: IConversation | null;
  currentChat: User & { isOnline: boolean };
  messages: IMessage[];
  onSendMessage: (text: string) => void;
  messageLoading: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  selectedConversation,
  currentChat,
  messages,
  onSendMessage,
  messageLoading,
}) => {
  const chatAreaRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [openMore, setOpenMore] = useState<boolean>(false);
  const [isUserBlocked, setIsUserBlocked] = useState<boolean>(
    selectedConversation?.isBlocked || false
  );

  // Handle message read receipts
  useEffect(() => {
    if (!currentChat?._id || messages.length === 0) return;

    // Find the last message from the other user that isn't read yet
    const lastMessage = [...messages]
      .reverse()
      .find(
        (msg) =>
          msg.sender === currentChat?._id && msg.status !== MessageStatus.READ
      );

    if (lastMessage) {
      // In a real app, you would emit a socket event here to mark messages as read
      console.log("Marking message as read:", lastMessage.content);
    }
  }, [currentChat?._id, messages]);

  const handleSendMessage = (text: string) => {
    if (text.trim()) {
      onSendMessage(text.trim());
    }
  };

  const handleProfileClick = () => {
    router.push(`/property/${selectedConversation?.propertyId}`);
  };

  const moreMenuRef = useRef<HTMLSpanElement>(null);

  // Handle click outside to close more menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(event.target as Node)
      ) {
        setOpenMore(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleMoreClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.stopPropagation();
    setOpenMore(!openMore);
  };

  const handleBlockUser = async () => {
    try {
      const response = await axios.post("/api/user/block", {
        targetUserId: currentChat._id,
      });

      const data = response.data;

      if (response.status == 200) {
        console.log("data", data);
        toast.success(data.message); // Replace with toast in production
        setIsUserBlocked(data.isBlocked);
        setOpenMore(false);
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      console.error("Error blocking user:", error);
      toast.error("Failed to block user");
    }
  };

  const handleClearChat = async () => {
    try {
      const response = await fetch("/api/chat/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId: currentChat._id }),
      });
      const data = await response.json();
      if (data.success) {
        alert(data.message); // Replace with toast in production
        setOpenMore(false);
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error("Error clearing chat:", error);
      alert("Failed to clear chat");
    }
  };

  const handleReportUser = async () => {
    const reason = prompt("Please enter a reason for reporting this user:");
    if (!reason) return;

    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportedUserId: currentChat._id,
          userId: selectedConversation?.participants.find(
            (p) => p._id !== currentChat._id
          )?._id, // Assuming current user is in participants
          message: reason,
        }),
      });
      const data = await response.json();
      if (data.success) {
        alert("User reported successfully");
        setOpenMore(false);
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error("Error reporting user:", error);
      alert("Failed to report user");
    }
  };

  return (
    <div className="border w-full lg:w-[70%] border-l lg:border-l-0 border-gray-300 h-full">
      {/* Header */}
      <div
        className="flex items-center justify-between cursor-pointer px-5 h-20 border-b border-gray-300"
        onClick={handleProfileClick}
      >
        <div className="flex gap-2">
          <div className="w-16 h-16 p-2 pl-0 pr-3">
            <img
              className="w-full rounded-lg border-gray-300 h-full object-cover"
              src={currentChat?.image || "/images/avatar.png"}
              alt={currentChat?.name}
            />
          </div>
          <div className="flex justify-center flex-col">
            <p className="font-semibold text-lg flex justify-between gap-2 items-center">
              {currentChat?.name || "default name"}{" "}
              {selectedConversation?.otherPersonMessageCount &&
              selectedConversation?.otherPersonMessageCount - 3 > 0 ? (
                <span className="text-xs w-5 h-5 rounded-full flex items-center justify-center bg-gray-200 text-[#7065F0] font-bold aspect-square">
                  {selectedConversation?.otherPersonMessageCount - 3}
                </span>
              ) : null}
            </p>
            <p className="text-[10px] flex items-center">
              <GoDotFill
                size={16}
                color={currentChat?.isOnline ? "#008000" : "#D0D0D0"}
              />
              {currentChat?.isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>

        <span
          ref={moreMenuRef}
          onClick={handleMoreClick}
          className="relative cursor-pointer w-10 h-10 hover:bg-gray-100 rounded-full flex items-center justify-center p-2"
        >
          <IoMdMore className="text-3xl" />
          {openMore && (
            <div className="absolute right-0 top-10 w-36 bg-white border text-xs border-gray-200 rounded-md shadow-lg z-10">
              <ul className="py-2">
                <li
                  onClick={handleClearChat}
                  className="px-4 py-2 hover:bg-gray-100 flex items-center justify-between cursor-pointer"
                >
                  Clear Chat <AiOutlineDelete size={18} />
                </li>
                <li
                  onClick={handleBlockUser}
                  className="px-4 py-2 text-[#D30404] hover:bg-gray-100 flex items-center justify-between cursor-pointer"
                >
                  {isUserBlocked ? "Unblock User" : "Block User"}
                  <MdBlock color="#D30404" size={18} />
                </li>
              </ul>
            </div>
          )}
        </span>
      </div>

      <div className="flex relative flex-col lg:h-[calc(80vh-80px)] h-[calc(85vh-80px)]">
        <ChatArea
          messageLoading={messageLoading}
          messages={messages}
          currentChat={currentChat}
          currentUserId={currentChat?._id}
          isBlocked={isUserBlocked}
        />
        <ChatInput
          onSendMessage={handleSendMessage}
          isUserBlocked={isUserBlocked}
        />
      </div>
    </div>
  );
};

export default ChatWindow;
