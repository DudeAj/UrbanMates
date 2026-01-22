import { useUserQueries } from "@/store/userStore";
import React, { PropsWithChildren, useEffect } from "react";
import { useRouter } from "next/navigation";
import NotFound from "@/components/layout/NotFound";
import useIsPremiumUser from "@/hooks/useIsPremiumUser";

interface IWithSubscription {
  children: React.ReactNode;
}

const WithSubscription: React.FC<PropsWithChildren<IWithSubscription>> = ({
  children,
}: IWithSubscription) => {
  const { currentUser } = useUserQueries();
  const isPremiumUser = useIsPremiumUser();
  const router = useRouter();

  useEffect(() => {
    if (!isPremiumUser) {
      router.replace("/subscription"); // redirect to subscription page
    }
  }, [currentUser, router]);

  if (!isPremiumUser) {
    // optionally return null or a loader while redirecting
    return <NotFound />;
  }

  return <>{children}</>;
};

export default WithSubscription;
