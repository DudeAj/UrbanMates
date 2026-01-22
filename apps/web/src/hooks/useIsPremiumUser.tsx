import React from "react";
import { useUserQueries } from "../store/userStore";

const useIsPremiumUser = () => {
  const { currentUser } = useUserQueries();
  const isPremiumUser =
    currentUser?.subscription &&
    currentUser?.subscription?.planSnapshot?.name !== "Free";
  return !!isPremiumUser;
};

export default useIsPremiumUser;
