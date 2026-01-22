"use client";
import React, { useEffect, useMemo, useRef } from "react";

interface ChatAreaProps {
    messageLoading: boolean;
}

const ChatAreaSkeleton: React.FC<ChatAreaProps> = ({ messageLoading }) => {
    const messageContainerRef = useRef<HTMLDivElement | null>(null);

    // Fake shimmer blocks
    const shimmerBlock = (w: string) => (
        <div className={`h-4 ${w} bg-gray-200 animate-pulse rounded-md`} />
    );

    // Scroll to bottom simulation
    useEffect(() => {
        if (messageContainerRef.current) {
            messageContainerRef.current.scrollTo({
                top: messageContainerRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messageLoading]);

    return (
        <div
            ref={messageContainerRef}
            className="space-y-6 mb-20 overflow-y-auto h-full lg:px-5 px-5"
        >
            {/* Caution Header */}
            <div className="flex mb-10 mt-5 flex-col items-center justify-between">
                <div className="h-4 w-24 bg-gray-200 animate-pulse rounded-md" />
                <div className="h-3 w-40 bg-gray-200 animate-pulse rounded-md mt-2" />
            </div>

            {/* Skeleton Chat Bubbles */}
            {[...Array(5)].map((_, i) => (
                <div key={i} className="space-y-4">
                    {/* Date Skeleton */}
                    <div className="flex justify-center">
                        <div className="h-4 w-28 bg-gray-200 animate-pulse rounded-full" />
                    </div>

                    {/* Messages */}
                    <div className="space-y-4">
                        {/* Left bubble */}
                        <div className="flex gap-2">
                            <div className="w-8 h-8 bg-gray-200 animate-pulse rounded-md" />

                            <div className="max-w-xs">
                                <div className="p-2 bg-gray-200 animate-pulse rounded-md space-y-2">
                                    {shimmerBlock("w-32")}
                                </div>
                                <div className="h-3 w-10 bg-gray-200 animate-pulse rounded-md mt-1" />
                            </div>
                        </div>

                        {/* Right bubble */}
                        <div className="flex gap-2 flex-row-reverse">
                            <div className="w-8 h-8 bg-gray-200 animate-pulse rounded-md" />

                            <div className="max-w-xs">
                                <div className="p-2 bg-gray-200 animate-pulse rounded-md space-y-2">
                                    {shimmerBlock("w-44")}
                                </div>
                                <div className="h-3 w-10 bg-gray-200 animate-pulse rounded-md mt-1 ml-auto" />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ChatAreaSkeleton;
