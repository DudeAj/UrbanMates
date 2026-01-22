import { usePostStore } from "@/store/postStore";
import React, { useEffect } from "react";
import { IoClose } from "react-icons/io5";

interface ModalProps {
  isOpen: boolean;
  onClose: (e?: React.MouseEvent) => void;
  small?: boolean;
  title?: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  small = false,
  title,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed overflow-y-scroll top-0 h-screen pb-5 left-0 right-0 z-60 flex justify-center bg-[#00000070]">
      <div className="my-4 lg:my-10">
        <div
          className={`relative ${
            !small ? "w-[95vw] md:w-[90vw] lg:w-[80vw]" : "w-[92vw]"
          }`}
        >
          <div className="flex absolute right-0 justify-end items-center my-4 px-5">
            {/* <h2 className="text-xl font-semibold">{title}</h2> */}
            <button
              className="text-gray-500 border p-0.5 border-[#C9C3FF] rounded hover:text-black"
              onClick={onClose}
            >
              <IoClose
                color="#7065F0"
                className="text-xl hover:cursor-pointer"
              />
            </button>
          </div>
          <div className="rounded pb-5">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
