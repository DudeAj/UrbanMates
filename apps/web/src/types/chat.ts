import { MessageStatus } from "@/lib/db/models/Message";
import { Types } from "mongoose";

// User information
export interface IUser {
  _id: string;
  name: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: string;
}

// Message structure
export interface IMessage {
  _id: string;
  sender: string;
  receiver: string;
  content: string;
  status: MessageStatus;
  conversation: string;
  isMine?: boolean;
  createdAt?: string;
}

// Chat room/conversation
export interface IChatRoom {
  _id: string;
  participants: string[]; // Array of user IDs
  lastMessage?: IMessage;
  unreadCount?: number;
  createdAt: string;
  updatedAt: string;
}

// Socket events
export interface ISocketTypingEvent {
  senderId: string;
  receiverId: string;
  isTyping: boolean;
}

export interface ISocketMessageEvent extends IMessage {
  // Additional socket-specific fields if needed
}

// Redux/State management
export interface ChatState {
  currentChat: IUser | null;
  messages: IMessage[];
  chatRooms: IChatRoom[];
  loading: boolean;
  error: string | null;
  isTyping: boolean;
  typingStatus: string;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Pagination
interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}
