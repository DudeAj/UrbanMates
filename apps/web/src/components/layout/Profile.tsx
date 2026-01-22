import React, { useEffect, useRef, useState } from "react";
import { useUserQueries } from "@/store/userStore";
import Image from "next/image";
import { CiLogout, CiEdit } from "react-icons/ci";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import { SlEnergy } from "react-icons/sl";
import { RxHamburgerMenu } from "react-icons/rx";
import { GoPlusCircle } from "react-icons/go";
import {
  IoPersonOutline,
  IoNotificationsOutline,
  IoDownloadOutline,
  IoHelpCircleOutline,
  IoShieldCheckmarkOutline,
  IoAlertCircleOutline,
  IoListOutline,
  IoChatboxEllipsesOutline,
} from "react-icons/io5";
import { MdOutlinePrivacyTip, MdOutlineHomeWork } from "react-icons/md";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import Amenities from "../ui/Amenities";
import { usePathname, useRouter } from "next/navigation";
import { usePostStore } from "@/store/postStore";
import useIsMobile from "@/hooks/useIsMobile";
import { useSettingStore } from "@/store/settingStore";

const Profile = () => {
  const [open, setOpen] = useState(false);
  const { currentUser, logout, updatePreferences, isLoading } =
    useUserQueries();
  const { setOpenModal, setPreferencesModalOpen, preferencesModalOpen } =
    usePostStore();
  const { toggleLoginModal } = useSettingStore();

  const router = useRouter();

  const menuRef = useRef<HTMLDivElement>(null);
  const menu = [
    ...(currentUser
      ? [
        {
          icon: <CiEdit size={20} />,
          title: "Edit Profile",
          onClick: () => router.push("/user-info"),
        },
        {
          icon: <IoPersonOutline size={20} />,
          title: "My Preferences",
          onClick: () => setPreferencesModalOpen(true),
        },
        // {
        //   icon: <IoChatboxEllipsesOutline size={20} />,
        //   title: "My Chats",
        //   onClick: () => router.push("/chat"),
        // },
        {
          icon: <MdOutlineHomeWork size={20} />,
          title: "Saved Listings",
          onClick: () => router.push("/saved-listings"),
        },
        {
          icon: <IoListOutline size={20} />,
          title: "My Listing",
          onClick: () => router.push("/my-listing"),
        },

      ]
      : []),

    {
      icon: <IoAlertCircleOutline size={20} />,
      title: "Privacy Policy",
      onClick: () => router.push("/privacy-policy"),
    },
    {
      icon: <IoShieldCheckmarkOutline size={20} />,
      title: "Terms & Conditions",
      onClick: () => router.push("/terms-and-conditions"),
    },

    // {
    //   icon: <IoNotificationsOutline size={20} />,
    //   title: "Notifications",
    // },
    // {
    //   icon: <IoDownloadOutline size={20} />,
    //   title: "Get App",
    // },
    // {
    //   icon: <IoHelpCircleOutline size={20} />,
    //   title: "Need Help?",
    // },
    // {
    //   icon: <SlEnergy size={20} />,
    //   title: "Upgrade to Pro",
    //   onClick: () => router.push("/subscription"),
    // },
  ];

  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);

  const [preferences, setPreferences] = useState([
    {
      text: "Night Owl",
      image: "/preferences/night-owl.svg",
    },
    {
      text: "Early bird",
      image: "/preferences/early-bird.svg",
    },
    {
      text: "Studious",
      image: "/preferences/study.svg",
    },
    {
      text: "Fitness Freak",
      image: "/preferences/fitness-freak.svg",
    },
    {
      text: "Sporty",
      image: "/preferences/sporty.svg",
    },
    {
      text: "Wanderer",
      image: "/preferences/wanderer.svg",
    },
    {
      text: "Party Lover",
      image: "/preferences/party-lover.svg",
    },
    {
      text: "Vegan",
      image: "/preferences/vegan.svg",
    },
    {
      text: "Non Alcoholic",
      image: "/preferences/non-alcoholic.svg",
    },
    {
      text: "Non Smoker",
      image: "/preferences/non-smoker.svg",
    },
    {
      text: "Music Lover",
      image: "/preferences/music-lover.svg",
    },
  ]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
    setOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  useEffect(() => {
    setSelectedPreferences(currentUser?.preferences || []);
  }, [currentUser]);

  const handleUpdatePreferences = async () => {
    const data = await updatePreferences(selectedPreferences);
    if (data) {
      setPreferencesModalOpen(false);
    }
  };
  const isMobile = useIsMobile();
  return (
    <div ref={menuRef} className="relative">
      <Modal
        isOpen={preferencesModalOpen}
        onClose={() => setPreferencesModalOpen(false)}
        title="My Preferences"
      >
        <div className="bg-white p-5">
          <div className="flex flex-col md:flex-row">
            <div className="flex flex-col gap-2 px-0 py-4 lg:p-10">
              <p className="font-semibold text-xl">Your Preferences</p>
              <p className="text-gray-500 w-full md:w-5/6">
                It will show others what kind of flatmate your prefer, please
                select at least 5 preferences to update
              </p>
            </div>
            <div className="pt-0 md:pt-10">
              <img
                className="w-80 object-cover"
                src="/images/addroom.svg"
                alt="preferences"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-center text-center w-full mt-10">
            <Amenities
              label=""
              cols={8}
              options={preferences}
              value={selectedPreferences}
              onChange={(values) => {
                setSelectedPreferences(
                  selectedPreferences.includes(values)
                    ? selectedPreferences.filter((item) => item !== values)
                    : [...selectedPreferences, values]
                );
              }}
            />
          </div>
          <div className="flex justify-center mt-10">
            <Button
              onClick={handleUpdatePreferences}
              disabled={!selectedPreferences.length}
            >
              {isLoading ? "Updating..." : "Update Preferences"}
            </Button>
          </div>
        </div>
      </Modal>
      <div
        onClick={() => setOpen((prev) => !prev)}
        className={`flex items-center justify-center`}
      >
        {currentUser ? (
          <div className="h-12 w-12 flex justify-center items-center rounded-full bg-gray-200 overflow-hidden hover:cursor-pointer">
            <img
              src={currentUser?.image || "/images/avatar.png"}
              alt="userName"
              width={48}
              height={48}
            />
          </div>
        ) : (
          <>
            {isMobile ? (
              <div className="h-[37px] w-12 flex justify-center items-center overflow-hidden hover:cursor-pointer">
                <RxHamburgerMenu color="#7065F0" size={30} />
              </div>
            ) : (
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLoginModal();
                  setOpen(false);
                  // router.push(
                  //   `/login?callbackUrl=${currentPath.replace("/", "")}`
                  // );
                }}
                className="text-sm font-semibold bg-[#7065F0] text-white py-2.5 px-3 rounded hover:bg-[#5d53d3]"
              >
                Login
              </Button>
            )}
          </>
        )}
      </div>
      <div
        className={`${open ? "block" : "hidden"
          } absolute top-16 right-0 z-50 w-60 border rounded border-gray-300 bg-white`}
      >
        <div className="py-2 border-b border-gray-300 px-5">
          <p className="text-md font-semibold">{currentUser?.name}</p>
          <p className="text-xs text-gray-500">{currentUser?.phoneNumber}</p>
          <div className="flex md:hidden flex-col justify-center items-center space-y-2 mt-2">
            {currentUser && !currentUser?.activePropertyCount ? (
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  setOpenModal(true);
                }}
                className="text-sm w-full font-semibold bg-[#7065F0] text-white py-2.5 px-3 rounded hover:bg-[#5d53d3]"
              >
                + Add Listing
              </Button>
            ) : (
              !currentUser && (
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLoginModal();
                    setOpen(false);
                    // router.push(
                    //   `/login?callbackUrl=${currentPath.replace("/", "")}`
                    // );
                  }}
                  className="text-sm w-full font-semibold bg-[#7065F0] text-white py-2.5 px-3 rounded hover:bg-[#5d53d3]"
                >
                  Login
                </Button>
              )
            )}
            <Button
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                router.push("/property");
              }}
              className="text-sm w-full font-semibold bg-[#7065F0] text-white py-2.5 px-3 rounded cursor-pointer hover:bg-[#5d53d3]"
            >
              View Listing
            </Button>
          </div>
        </div>

        <div className="flex gap-1 flex-col">
          {menu.map((item, index) => {
            return (
              <div
                key={item.title}
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
                className="px-5 py-2 hover:bg-gray-100 hover:cursor-pointer justify-between flex items-center text-black/65 gap-2"
              >
                <div className="flex items-center gap-2">
                  {item.icon}
                  <p className="text-sm">{item.title}</p>
                </div>
                <MdOutlineKeyboardArrowRight size={20} />
              </div>
            );
          })}
        </div>
        {currentUser && (
          <div
            onClick={handleLogout}
            className="px-5 py-2 border-t hover:bg-gray-100 hover:cursor-pointer border-gray-300 flex items-center gap-3"
          >
            <CiLogout />
            <p className="text-sm">Logout</p>
          </div>
        )}
      </div>
      {/* Dropdown menu would go here */}
    </div>
  );
};

export default Profile;
