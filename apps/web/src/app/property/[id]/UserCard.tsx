import React from "react";
import { useProperty } from "@/store/propertyStore";
import { useUserQueries } from "@/store/userStore";
import { usePathname, useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { IoCallOutline, IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { IProperty } from "@/lib/db/models";
import useIsPremiumUser from "@/hooks/useIsPremiumUser";
import { useSettingStore } from "@/store/settingStore";

type UserCardProps = {
  currentProperty: IProperty;
};

const UserCard: React.FC<UserCardProps> = ({ currentProperty }) => {
  const { currentUser } = useUserQueries();
  const isPremiumUser = useIsPremiumUser();
  const { toggleLoginModal } = useSettingStore();
  const pathname = usePathname();
  const currentPathName = pathname.replace("/", "");
  const router = useRouter();

  const handleChatClick = () => {
    if (!currentUser) {
      toggleLoginModal();
      return;
    }

    if (!isPremiumUser && currentUser?.messageLimitExceeded) {
      router.push(`/subscription?callbackUrl=${currentPathName}`);
      return; // Show subscription options instead
    }

    if (currentProperty?.user?._id) {
      router.push(`/chat?userId=${currentProperty.user._id}`);
    }
  };

  const handleCallClick = () => {
    if (!currentUser) {
      toggleLoginModal();
      return;
    }
    if (!isPremiumUser) {
      router.push(`/subscription?callbackUrl=${currentPathName}`);
      return; // Show subscription options
    }
    if (currentProperty?.user?.phoneNumber && currentProperty?.mobileVisible) {
      window.location.href = `tel:${currentProperty.user.phoneNumber}`;
    }
  };
  return (
    <div className="fixed w-full bottom-0 lg:relative left-0 bg-[#7E59EF] rounded-t-lg py-4 px-4 lg:px-0 lg:py-0 lg:bg-transparent flex lg:block items-center">
      <div className="static lg:absolute -top-20 left-0 w-18 lg:w-full flex justify-center">
        <img
          className="w-full lg:w-40 h-full aspect-square rounded-full lg:h-40 border lg:border object-cover lg:rounded border-gray-300"
          src={
            currentProperty?.user?.image || "/images/default-user-profile.avif"
          }
          alt="flat"
        />
      </div>
      <div className="p-0 pl-2 w-full lg:p-5 rounded mt-0 lg:mt-20 h-auto lg:h-54 flex flex-row items-center lg:flex-col justify-end shadow-none lg:shadow-[0_1px_2px_0_rgba(60,64,67,0.3),_0_1px_3px_1px_rgba(60,64,67,0.15)]">
        <p className="lg:text-center w-full text-left text-white lg:text-black font-semibold text-lg">
          {currentProperty?.user?.name || "Property Owner"}
        </p>
        <div className="flex gap-2 mt-0 lg:mt-5 w-full lg:hidden">
          {currentProperty?.mobileVisible && (
            <Button
              disabled={currentProperty?.user?._id === currentUser?._id}
              bgColor="#fff"
              textColor="#7E59EF"
              className="w-full text-black"
              startIcon={<IoCallOutline />}
              onClick={handleCallClick}
            >
              Call
            </Button>
          )}
          <Button
            bgColor="#fff"
            textColor="#7E59EF"
            disabled={currentProperty?.user?._id === currentUser?._id}
            className="w-full"
            onClick={handleChatClick}
            startIcon={<IoChatbubbleEllipsesOutline />}
          >
            Chat
          </Button>
        </div>
        <div className="lg:flex gap-2 mt-0 lg:mt-5 w-full hidden">
          {currentProperty.mobileVisible && (
            <Button
              className="w-full"
              startIcon={<IoCallOutline />}
              onClick={handleCallClick}
              disabled={currentProperty?.user?._id === currentUser?._id}
            >
              Call
            </Button>
          )}
          <Button
            className="w-full"
            onClick={handleChatClick}
            startIcon={<IoChatbubbleEllipsesOutline />}
            disabled={currentProperty?.user?._id === currentUser?._id}
          >
            Chat
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UserCard;
