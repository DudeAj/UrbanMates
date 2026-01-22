"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Header } from "./Header";

const HeaderWrapper = () => {
  const pathname = usePathname();
  const hideHeader = ["/login", "/register", "/verify-otp"].includes(pathname);
  return <>{!hideHeader && <Header />}</>;
};

export default HeaderWrapper;
