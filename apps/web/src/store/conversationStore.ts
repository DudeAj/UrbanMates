import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { IConversations } from "@/lib/db/models/Conversation";
import { apiClient } from "@/lib/api";
import { User } from "@/lib/types/user";

export interface IMessage {
  _id: string;
  sender: string | User;
  content: string;
  conversation: string;
  readBy: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IConversation extends Omit<IConversations, "latestMessage"> {
  latestMessage: IMessage;
}

// Query keys
const conversationKeys = {
  all: ["conversations"] as const,
  lists: () => [...conversationKeys.all, "list"] as const,
  list: (filters: Record<string, any>) =>
    [...conversationKeys.lists(), { filters }] as const,
  details: () => [...conversationKeys.all, "detail"] as const,
  detail: (id: string) => [...conversationKeys.details(), id] as const,
};

// API functions
const fetchConversations = async (): Promise<IConversation[]> => {
  const { data } = await apiClient.get<{ conversations: IConversation[] }>("/conversations");
  return data.conversations;
};

const fetchConversation = async (id: string): Promise<IConversation> => {
  const { data } = await apiClient.get<{ conversation: IConversation }>(`/conversations/${id}`);
  return data.conversation;
};

const createConversation = async (conversationData: {
  participants: string[];
  propertyId?: string;
}): Promise<IConversation> => {
  const { data } = await apiClient.post<{ conversation: IConversation }>("/conversations", conversationData);
  return data.conversation;
};

const updateConversation = async ({
  id,
  ...updates
}: {
  id: string;
  [key: string]: any;
}): Promise<IConversation> => {
  const { data } = await apiClient.patch<{ conversation: IConversation }>(`/conversations/${id}`, updates);
  return data.conversation;
};

const deleteConversation = async (id: string): Promise<void> => {
  await apiClient.delete(`/conversations/${id}`);
};

// React Query hooks
export const useConversations = () => {
  return useQuery({
    queryKey: conversationKeys.lists(),
    queryFn: fetchConversations,
  });
};

export const useConversation = (id: string) => {
  return useQuery({
    queryKey: conversationKeys.detail(id),
    queryFn: () => fetchConversation(id),
    enabled: !!id,
  });
};

export const useCreateConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createConversation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: conversationKeys.lists() });
    },
  });
};

export const useUpdateConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateConversation,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: conversationKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: conversationKeys.detail(data._id),
      });
    },
  });
};

export const useDeleteConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteConversation,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: conversationKeys.lists() });
      queryClient.removeQueries({ queryKey: conversationKeys.detail(id) });
    },
  });
};
