import React, { useEffect, useRef, useState } from "react";
import { TbSend } from "react-icons/tb";
import SendIcon from "../icons/SendIcon";
import { useUserQueries } from "@/store/userStore";
import useIsPremiumUser from "@/hooks/useIsPremiumUser";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface IProps {
  onSendMessage: (a: string) => void;
  isUserBlocked: boolean;
}

const ChatInput: React.FC<IProps> = ({ onSendMessage, isUserBlocked }) => {
  const [message, setMessage] = useState<string>("");
  const isPremiumUser = useIsPremiumUser();
  const { currentUser } = useUserQueries();
  const messageRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const handleSendMessage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isPremiumUser && currentUser?.messageLimitExceeded) {
      toast.error("Message limit exceeded");
      return;
    }
    if (isUserBlocked) return;
    onSendMessage(message);
    setMessage("");
  };

  useEffect(() => {
    if (!message || !messageRef.current) return;

    const el = messageRef.current;

    // add class
    el.classList.add("pb-3");

    // remove class after animation duration (e.g., 400ms)
    const timer = setTimeout(() => {
      el.classList.remove("pb-3");
    }, 100);

    return () => clearTimeout(timer);
  }, [message]);

  const handleNavigate = () => {
    router.push("/subscription");
  };

  return (
    <form
      onSubmit={handleSendMessage}
      className="border left-5 right-5 absolute bottom-5 rounded-md border-[#E2E8F0] flex items-center px-3"
    >
      {!isPremiumUser && currentUser?.messageLimitExceeded && (
        <div
          ref={messageRef}
          className="absolute transition-all -top-8 duration-300 left-0 h-full flex items-center justify-center"
        >
          <p className="text-[10px] text-gray-700 font-light">
            Please{" "}
            <span
              onClick={handleNavigate}
              className="text-[#7065F0] hover:cursor-pointer hover:underline"
            >
              buy premium
            </span>{" "}
            to send more message{" "}
          </p>
        </div>
      )}

      <input
        disabled={isUserBlocked}
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="text-sm w-full py-2 outline-0 disabled:opacity-50 disabled:cursor-not-allowed"
        placeholder="Type a message"
      />

      <button
        type="submit"
        className="hover:cursor-pointer hover:bg-gray-100 p-2 rounded-full flex items-center justify-center"
      >
        <SendIcon />
      </button>
    </form>
  );
};

export default ChatInput;
