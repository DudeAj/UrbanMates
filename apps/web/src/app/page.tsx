// src/app/page.tsx - Home Page

"use client";
// import { useEffect } from "react";
// import { Header } from "@/components/layout/Header";
// import { FlatCard } from "@/components/ui/FlatCard";
// import { useFlatsStore } from "@/store/flatsStore";
import Hero from "@/components/layout/Hero";
import WhyChoose from "@/components/layout/WhyChoose";
import FrequentlyAskedQuestions from "@/components/layout/FrequentlyAskedQuestions";
import Bottom from "@/components/layout/Bottom";
import Testimonials from "@/components/layout/Testimonials";
import Suggestions from "@/components/layout/Suggestions";
import PostType from "@/components/layout/PostType";
import MobileSection from "@/components/layout/MobileSection";

export default function HomePage() {
  // useUserQueries();
  return (
    <div className="min-h-screen mx-auto max-w-full xl:max-w-[1920px] bg-white text-black">
      {/* <Header /> */}
      <main className="mx-auto">
        <Hero />
        {/* <Options /> */}
        <WhyChoose />
        {/* <MobileSection /> */}
        <Testimonials />
        <FrequentlyAskedQuestions />
        <Bottom />
        <Suggestions />
      </main>
    </div>
  );
}
