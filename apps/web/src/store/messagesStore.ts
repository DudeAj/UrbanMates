// src/store/messagesStore.ts
import { create } from "zustand";
import { Message } from "@/lib/types/user";

interface MessagesState {
  conversations: Record<string, Message[]>; // userId -> messages
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchConversations: () => Promise<void>;
  sendMessage: (
    receiverId: string,
    content: string,
    flatId?: string
  ) => Promise<void>;
}

export const useMessagesStore = create<MessagesState>((set, get) => ({
  conversations: {},
  isLoading: false,
  error: null,

  fetchConversations: async () => {
    set({ isLoading: true, error: null });
    try {
      // Fetch conversations from REST API
      const response = await fetch("/api/conversations");
      const data = await response.json();
      set({ conversations: data, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  sendMessage: async (receiverId, content, flatId) => {
    set({ isLoading: true, error: null });
    try {
      // Send message via REST API
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId, content, flatId }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const newMessage = await response.json();

      set((state) => {
        const existingConversation = state.conversations[receiverId] || [];
        return {
          conversations: {
            ...state.conversations,
            [receiverId]: [...existingConversation, newMessage],
          },
          isLoading: false,
        };
      });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },
}));
