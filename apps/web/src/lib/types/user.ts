import { GENDER } from "@/constant";
import { ISubscription } from "../db/models/Subscription";

// src/lib/types/user.ts
export interface User {
  _id: string;
  name: string;
  preferences: string[];
  phoneNumber: string;
  gender: GENDER;
  image?: string;
  bio?: string;
  subscription: {
    isActive: boolean;
    expiresAt?: Date;
    endDate?: Date;
    startDate?: Date;
    planSnapshot?: ISubscription;
  };
  createdAt: Date;
  activePropertyCount?: number;
  messageLimitExceeded?: boolean;
  unreadMessagesCount?: number;
  totalMessagesCount?: number;
}

export interface Message {
  _id: string;
  content: string;
  senderId: string;
  receiverId: string;
  propertyId?: string;
  read: boolean;
  createdAt: Date;
}
