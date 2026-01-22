import React from "react";
import { IoClose } from "react-icons/io5";

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  small?: boolean;
  title?: string;
  children: React.ReactNode;
}

const Dialog: React.FC<DialogProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed overflow-y-scroll items-center top-0 pt-10 w-screen h-screen z-50 flex justify-center bg-[#00000070]">
      <div className="rounded bg-white h-50 w-11/12 md:w-1/2">{children}</div>
    </div>
  );
};

export default Dialog;
