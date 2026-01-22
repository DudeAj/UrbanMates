"use client";
import { HiOutlineExclamationCircle } from "react-icons/hi";

export default function ProfilePageSkeleton() {
  return (
    <div className="px-30 py-10 animate-pulse">
      {/* Profile Image & Info */}
      <div className="flex items-center gap-2">
        <div className="w-20 h-20 bg-gray-300 rounded border border-gray-300" />
        <div>
          <div className="w-32 h-4 bg-gray-300 rounded mb-2" />
          <div className="w-24 h-3 bg-gray-200 rounded" />
        </div>
      </div>

      {/* Form Skeleton */}
      <div className="grid mt-10 grid-cols-2 gap-5">
        <div className="flex flex-col gap-2">
          <div className="w-16 h-3 bg-gray-200 rounded" />
          <div className="h-10 bg-gray-300 rounded" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="w-28 h-3 bg-gray-200 rounded" />
          <div className="h-10 bg-gray-300 rounded" />
        </div>
        <div className="w-full flex flex-col gap-2">
          <div className="w-16 h-3 bg-gray-200 rounded" />
          <div className="flex gap-4">
            <div className="w-20 h-10 bg-gray-300 rounded" />
            <div className="w-20 h-10 bg-gray-300 rounded" />
          </div>
        </div>
        <div className="col-span-2">
          <div className="h-10 bg-gray-400 rounded" />
        </div>
      </div>

      {/* My Plan Section */}
      <div className="flex items-center gap-16 h-32 bg-gray-200 mt-10 p-5 px-10 rounded">
        <div>
          <div className="w-12 h-3 bg-gray-300 rounded mb-1" />
          <div className="w-20 h-4 bg-gray-400 rounded" />
        </div>
        <div>
          <div className="w-16 h-3 bg-gray-300 rounded mb-1" />
          <div className="w-24 h-4 bg-gray-400 rounded" />
        </div>
        <div className="w-20 h-20 bg-gray-300 rounded" />
      </div>

      {/* Warning Text */}
      <p className="mt-10 text-xs flex items-center gap-2 text-yellow-600 bg-yellow-100 p-3 rounded">
        <HiOutlineExclamationCircle size={15} className="text-yellow-400" />
        <span className="w-64 h-3 bg-gray-300 rounded" />
      </p>

      {/* Delete Button */}
      <div className="mt-10 flex justify-center">
        <div className="w-32 h-10 bg-gray-400 rounded" />
      </div>
    </div>
  );
}
