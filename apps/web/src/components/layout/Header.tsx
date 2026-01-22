"use client";
import { useRouter, usePathname } from "next/navigation";
import LogoImage from "../ui/LogoImage";
import Button from "../ui/Button";
import Profile from "./Profile";
import Posts from "./Posts";
import Modal from "../ui/Modal";
import { usePostStore } from "@/store/postStore";
import { useUserQueries } from "@/store/userStore";
import { useSettingStore } from "@/store/settingStore";
import LoginModal from "./LoginModal";
import Link from "next/link";
import { IoChatbubbleEllipsesSharp } from "react-icons/io5";
import { PiChatTeardropDotsFill } from "react-icons/pi";
import { GoPlusCircle } from "react-icons/go";
import { MdAddHomeWork } from "react-icons/md";
import { BsHouseAddFill } from "react-icons/bs";

const Header: React.FC = () => {
  const pathname = usePathname();

  const { setShowForm, setSelectedForm, setOpenModal, openModal } =
    usePostStore()

  const skipFetch = ["/login", "/register", "/verify-otp"].includes(pathname);
  const { currentUser, logout } = useUserQueries({ enabled: !skipFetch });
  const router = useRouter();

  const handleModalClose = () => {
    setOpenModal(false);
    setShowForm(false);
    setSelectedForm(null);
  };

  if (skipFetch) {
    return null;
  }

  return (
    <header className=" top-0 z-50 py-3">
      <LoginModal />
      <div className="mx-auto px-4 lg:px-48">
        <Modal isOpen={openModal} onClose={handleModalClose} title="Posts">
          <Posts />
        </Modal>
        <div className="flex justify-between h-16">
          <div className="flex cursor-pointer" onClick={() => router.push("/")}>
            <div className="flex items-center">
              <LogoImage
                className="w-[200px] md:w-[280px] h-[70px] md:h-[80px]"
                width={280}
                height={80}
              />
            </div>
            {/* <div className="md:hidden flex items-center">
              <LogoImage width={200} height={60} />
            </div> */}
          </div>
          <div className="flex items-center">
            {/* {currentUser ? ( */}
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-4">
                {currentUser && !currentUser?.activePropertyCount && (
                  <Button
                    onClick={() => setOpenModal(true)}
                    className="text-sm font-semibold bg-[#7065F0] text-white py-2.5 px-3 rounded hover:bg-[#5d53d3]"
                  >
                    + Add Listing
                  </Button>
                )}
                <Button
                  onClick={() => router.push("/property")}
                  className="text-sm font-semibold bg-[#7065F0] text-white py-2.5 px-3 rounded cursor-pointer hover:bg-[#5d53d3]"
                >
                  View Listing
                </Button>

                {/* <Link
                  href="/property"
                  className="text-sm font-semibold  py-2.5 px-3 rounded cursor-pointer hover:text-[#5d53d3]"
                >
                  View Listing
                </Link> */}
              </div>

              {/* <BsHouseAddFill color="#7065F0" size={32} className="cursor-pointer" onClick={() => setOpenModal(true)} /> */}
              {currentUser && currentUser?.totalMessagesCount && <div className="relative">
                <PiChatTeardropDotsFill color="#7065F0" size={32} className="cursor-pointer" onClick={() => router.push("/chat")} />
                {currentUser?.unreadMessagesCount && currentUser.unreadMessagesCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-white font-bold text-[10px] p-2 text-[#7065F0] rounded-full flex items-center justify-center">
                    {currentUser.unreadMessagesCount}
                  </span>
                )}
              </div>}
              <div className="flex items-center space-x-4">
                <Profile />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
