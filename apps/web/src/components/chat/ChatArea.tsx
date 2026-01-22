"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { IMessage } from "@/types/chat";
import { MessageStatus } from "@/lib/db/models/Message";
import { User } from "@/lib/types/user";
import { useUserQueries } from "@/store/userStore";
import { Discuss } from "react-loader-spinner";
import {
  IoWarningOutline,
  IoCheckmark,
  IoCheckmarkDoneOutline,
} from "react-icons/io5";
import { BsExclamation } from "react-icons/bs";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";

interface ChatAreaProps {
  currentChat: User & { isOnline: boolean };
  messages: IMessage[];
  currentUserId: string;
  messageLoading: boolean;
  isBlocked: boolean;
}

const ChatArea: React.FC<ChatAreaProps> = ({
  currentChat,
  messages,
  messageLoading,
  currentUserId,
  isBlocked,
}) => {
  const { currentUser } = useUserQueries();
  const [canDelete, setCanDelete] = useState(false);
  const messageContainerRef = useRef<HTMLDivElement | null>(null);
  // Group messages by date
  const groupedMessages = useMemo(() => {
    const groups: { [key: string]: IMessage[] } = {};

    messages?.forEach((message) => {
      const date = format(
        new Date(message?.createdAt || new Date()),
        "yyyy-MM-dd"
      );
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });

    return groups;
  }, [messages]);

  useEffect(() => {
    if (messageContainerRef.current) {
      messageContainerRef.current.scrollTo({
        top: messageContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);
  // Get status icon based on message status
  const getStatusIcon = (status: MessageStatus, isMine: boolean) => {
    if (!isMine) return null;

    switch (status) {
      case MessageStatus.SENT:
        return <IoCheckmark />;
      case MessageStatus.DELIVERED:
        return (
          <span className="flex items-center">
            <IoCheckmarkDoneOutline color="#ccc" />
          </span>
        );
      case MessageStatus.READ:
        return (
          <span className="flex items-center">
            <IoCheckmarkDoneOutline fontWeight={600} color="#7A5CE0" />
          </span>
        );
      case MessageStatus.FAILED:
        return <BsExclamation color="#FF0000" />;
      default:
        return null;
    }
  };

  // Format message time
  const formatMessageTime = (timestamp: string) => {
    return format(new Date(timestamp), "h:mm a");
  };

  if (Object.keys(groupedMessages).length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        <p className="text-center">
          No messages yet.
          <br /> Start a conversation!
        </p>
      </div>
    );
  }

  const handleOption = () => {
    setCanDelete((prev) => !prev);
  };

  const handleDeleteChat = () => {
    console.log("");
  };
  return (
    <div
      ref={messageContainerRef}
      className="space-y-6 mb-20 overflow-y-auto h-full lg:px-5 px-5"
    >
      <div className="flex mb-10 mt-5 flex-col items-center justify-between">
        <p className="text-black font-semibold flex items-center gap-1">
          Caution <IoWarningOutline color="#FFD67E" size={20} />
        </p>
        <p className="text-xs text-gray-500">
          Never transfer money without viewing the property and meeting the
          roommates.
        </p>
      </div>

      {messageLoading ? (
        <div className="flex justify-center items-center">
          <Discuss
            visible={true}
            height="80"
            width="80"
            ariaLabel="discuss-loading"
            wrapperStyle={{}}
            wrapperClass="discuss-wrapper"
            color="#fff"
            //@ts-ignore
            backgroundColor="#7065F0"
          />
        </div>
      ) : (
        Object.entries(groupedMessages).map(([date, dateMessages]) => (
          <div key={date} className="space-y-4">
            {/* Date header */}
            <div className="relative flex justify-center">
              <div className="px-3 py-1 text-xs bg-gray-100 text-gray-500 rounded-full">
                {format(new Date(date), "MMMM d, yyyy")}
              </div>
            </div>

            {/* Messages for this date */}
            <div className="space-y-4 ">
              {dateMessages.map((message) => {
                const isMine = message.sender !== currentUserId;
                // const showAvatar =
                //   !isMine &&
                //   (dateMessages.indexOf(message) === 0 ||
                //     dateMessages[dateMessages.indexOf(message) - 1]?.sender !==
                //       message.sender);

                return (
                  <div
                    key={message._id}
                    className={`flex justify-start gap-2 ${
                      isMine ? "flex-row-reverse" : ""
                    }`}
                  >
                    <div className="flex-shrink-0 mr-2">
                      <img
                        src={
                          (isMine ? currentUser?.image : currentChat?.image) ||
                          "/images/avatar.png"
                        }
                        alt={
                          (isMine ? currentUser?.name : currentChat?.name) ||
                          "User"
                        }
                        className="w-8 h-8 rounded-md"
                      />
                    </div>

                    <div className="max-w-xs md:max-w-md lg:max-w-lg xl:max-w-xl">
                      <div className={`rounded-lg relative`}>
                        <p
                          className={`break-words flex items-center gap-2 text-sm p-1 px-3 rounded-md  ${
                            isMine
                              ? "text-white bg-[#7065F0] pr-1"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {message.content}
                          {/* {isMine &&<span onClick={handleOption} className="flex shadow items-center gap-1 hover:bg-gray-700 rounded-sm hover:cursor-pointer"><MdOutlineKeyboardArrowDown color="#ffffff"/></span>} */}
                        </p>
                        {/* {canDelete && <div className="absolute right-0 bottom-full bg-white shadow p-1 w-24">
                        <p onClick={handleDeleteChat} className="px-2 py-1 text-xs text-gray-500 hover:text-white cursor-pointer hover:bg-[#7065F0] rounded-md">Delete</p>
                      </div>} */}
                        <div
                          className={`flex items-center mt-1 space-x-1 text-xs ${
                            isMine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <span className="text-[9px] text-gray-500">
                            {formatMessageTime(
                              message?.createdAt || new Date().toISOString()
                            )}
                          </span>
                          {isMine && (
                            <span className="flex items-center">
                              {getStatusIcon(
                                message?.status || MessageStatus.SENT,
                                isMine
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Message status info */}
                      {isMine && message.status === MessageStatus.FAILED && (
                        <p className="text-xs text-red-500 mt-1 text-right">
                          Failed to send. Tap to retry.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
      {isBlocked && (
        <div className="w-full flex justify-center mb-6 mt-4">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 max-w-md w-full rounded">
            <div className="flex items-center gap-2">
              <IoWarningOutline
                className="text-yellow-500 flex-shrink-0"
                size={20}
              />
              <p className="text-yellow-700 font-medium">Blocked</p>
            </div>
            <p className="text-yellow-600 text-sm mt-1">
              You won't receive/send messages from this user until unblocked.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatArea;
