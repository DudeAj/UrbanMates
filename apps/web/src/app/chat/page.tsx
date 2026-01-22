"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { IMessage } from "@/types/chat";
import List from "@/components/chat/List";
import ChatWindow from "@/components/chat/ChatWindow";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageStatus } from "@/lib/db/models/Message";
import axios from "axios";
import { IConversations } from "@/lib/db/models/Conversation";
import { User } from "@/lib/types/user";
import process from "process";
import { useUserQueries } from "@/store/userStore";
import { IConversation, useConversations } from "@/store/conversationStore";
// import WithSubscription from "@/HOC/WithSubscription";
// import { getCookiesToken } from "@/lib/utils/auth";

export const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

const getAuthToken = () => localStorage.getItem("token");

const ChatPage = () => {
  const { currentUser, isLoading } = useUserQueries();

  const [socket, setSocket] = useState<Socket | null>(null);
  const [currentChat, setCurrentChat] = useState<User | null>(null);
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [selectedConversation, setSelectedConversation] =
    useState<IConversation | null>(null);
  const [messageLoading, setMessageLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const receiverId = searchParams.get("userId") || null;

  const {
    data: conversations,
    // isLoading,
    // error
  } = useConversations();
  console.log("conversations------", conversations);

  // const ensureConversation = async () => {
  //   try {
  //     const conversionalData = await axios.get("/api/conversations");
  //     // setConversations(conversionalData.data.conversations);
  //   } catch (error) {
  //     console.error("Error ensuring conversation:", error);
  //   }
  // };

  // Handle new messages
  const handleNewMessage = useCallback(
    (message: IMessage) => {
      setMessages((prev) => [...prev, message]);

      // Mark as read if it's the active chat
      if (message.sender === currentChat?._id && socket) {
        socket.emit("messageRead", {
          messageId: message._id,
          senderId: message.sender,
        });
      }
    },
    [currentChat?._id, socket]
  );

  //connect to the sockets
  useEffect(() => {
    if (!currentUser?._id && !isLoading) {
      // router.push("/login");
      return;
    }
    if (currentUser?._id) {
      console.log("C", getAuthToken());
      const newSocket = io(SOCKET_URL, {
        withCredentials: true,
        auth: {
          token: getAuthToken() || "",
        },
        query: { userId: currentUser._id }, // 🔥 Add this line
      });

      setSocket(newSocket);
      newSocket.emit("addUser", currentUser._id);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [currentUser, isLoading, router]);

  useEffect(() => {
    if (conversations && receiverId) {
      const conversation = conversations?.find((conversation) =>
        conversation.participants.some(
          (participant) => participant._id === receiverId
        )
      );
      if (conversation) {
        setSelectedConversation(conversation as IConversation);
        setCurrentChat(
          conversation.participants.find(
            (participant) => participant._id !== currentUser?._id
          ) as User
        );
      }
    }
  }, [conversations, receiverId]);

  useEffect(() => {
    if (!socket) return;

    const onMessage = (message: IMessage) => {
      handleNewMessage({
        ...message,
        isMine: message.sender === currentUser?._id,
      });
    };

    const onMessageRead = ({
      messageId,
      readAt,
    }: {
      messageId: string;
      readAt: string;
    }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === messageId
            ? { ...msg, status: MessageStatus.READ, readAt }
            : msg
        )
      );
    };

    const onOnlineUsers = (users: string[]) => {
      console.log("users", users);
      setOnlineUsers(new Set(users));
    };

    socket.on("receiveMessage", onMessage);
    socket.on("messageRead", onMessageRead);
    socket.on("onlineUsers", onOnlineUsers); // 👈 Add this

    return () => {
      socket.off("receiveMessage", onMessage);
      socket.off("messageRead", onMessageRead);
      socket.off("onlineUsers", onOnlineUsers); // 👈 Add this
    };
  }, [socket, currentUser?._id, handleNewMessage]);

  // Load messages when chat changes
  const loadMessages = useCallback(async () => {
    setMessageLoading(true);
    if (!selectedConversation?._id || !currentUser?._id) return;

    try {
      const response = await axios.get(
        `/api/messages?conversationId=${selectedConversation?._id}`
      );
      const data = response.data;
      setMessages(data || []);
      setMessageLoading(false);

      // Mark messages as read
      const unreadMessages = data.filter(
        (msg: IMessage) =>
          msg.sender === currentChat?._id && msg.status !== MessageStatus.READ
      );

      if (unreadMessages.length > 0 && socket) {
        socket.emit("markAsRead", {
          messageIds: unreadMessages.map((msg: IMessage) => msg._id),
          senderId: currentChat?._id,
        });
      }
    } catch (error) {
      setMessageLoading(false);
      console.error("Error loading messages:", error);
    }
  }, [selectedConversation?._id, currentUser?._id, socket]);

  // Load messages when chat changes
  useEffect(() => {
    if (currentChat?._id) {
      loadMessages();
    }
  }, [currentChat?._id, loadMessages]);

  // Handle sending a message
  const handleSendMessage = useCallback(
    async (text: string) => {
      if (!socket || !currentChat?._id || !currentUser?._id) return;
      const newMessage: IMessage = {
        sender: currentUser._id,
        receiver: currentChat._id,
        content: text,
        status: MessageStatus.SENT,
        conversation: selectedConversation?._id as string,
        _id: Date.now().toString(),
      };
      // if (!isPremiumUser && currentUser?.messageLimitExceeded) {
      //   toast.error("Message limit exceeded");
      //   return;
      // }

      // Optimistic update
      setMessages((prev) => [...prev, newMessage]);
      socket.emit("sendMessage", newMessage);
    },
    [socket, currentChat?._id, currentUser]
  );

  useEffect(() => {
    if (!currentUser?._id) return;
    // ensureConversation();
  }, [currentUser, receiverId, searchParams]);

  useEffect(() => {
    const showChat = searchParams.get("chat") && searchParams.get("userId");
    if (!showChat) {
      setCurrentChat(null);
      setSelectedConversation(null);
      setMessages([]);
    }
  }, [searchParams]);

  return (
    <div className="mx-auto py-2 md:py-4 px-4 md:px-8 lg:px-48">
      {/* <p onClick={handleBackClick} className="cursor-pointer block lg:hidden">
          Back
        </p> */}
      <div className="flex flex-col md:flex-row justify-between h-[85vh] lg:h-[85vh]">
        <List
          socket={socket}
          currentChat={currentChat}
          onSelectChat={setCurrentChat}
          currentUserId={currentUser?._id || ""}
          onlineUsers={onlineUsers}
          conversations={conversations || []}
          setSelectedConversation={setSelectedConversation}
        />

        {currentChat ? (
          <ChatWindow
            // ensureConversation={ensureConversation}
            messageLoading={messageLoading}
            currentChat={{
              ...currentChat,
              isOnline: onlineUsers.has(currentChat._id),
            }}
            selectedConversation={selectedConversation}
            messages={messages}
            onSendMessage={handleSendMessage}
          />
        ) : (
          <div className="flex-1 hidden lg:flex border border-gray-300 items-center justify-center">
            <p>Select a chat to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
