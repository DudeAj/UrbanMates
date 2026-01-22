import { User } from "@/lib/types/user";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

// API functions using TanStack Query
const userAPI = {
  login: async ({ phoneNumber, otp }: { phoneNumber: string; otp: string }) => {
    const response = await axios.post("/api/auth/otp/verify", {
      phoneNumber,
      otp,
    });
    return response.data;
  },

  fetchUser: async (): Promise<User> => {
    const response = await axios.get("/api/user");
    return response.data;
  },

  updateUser: async (formData: FormData): Promise<User> => {
    const response = await fetch("/api/user", {
      method: "POST",
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to update user");
    }
    return data.user;
  },

  updatePreferences: async (preferences: string[]): Promise<User> => {
    const response = await fetch("/api/user", {
      method: "PATCH",
      body: JSON.stringify({ preferences }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to update preferences");
    }
    return data.user;
  },

  logout: async (): Promise<{ success: boolean }> => {
    const response = await axios.post("/api/auth/logout");
    return response.data;
  },
};

// React Query hooks
export const useUserQueries = (options?: { enabled: boolean }) => {
  const queryClient = useQueryClient();

  // 1. Try to get user from localStorage
  const localUser =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("user") || "null")
      : null;

  const {
    data: currentUser,
    isLoading,
    error,
    refetch: refetchUser, // Expose the refetch function
  } = useQuery<User>({
    queryKey: ["currentUser"],
    enabled: options?.enabled ?? false,
    queryFn: async () => {
      try {
        const data = await userAPI.fetchUser();
        // Update localStorage whenever the user data is fetched
        if (data) {
          const { subscription, ...rest } = data;
          localStorage.setItem("user", JSON.stringify(rest));
        }
        console.log("user login data", data);
        return data;
      } catch (error: any) {
        if (error?.status === 401) {
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          // Optional: redirect to login page
          // window.location.href = "/login";
        }
        throw error;
      }
    },
    retry: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes
    placeholderData: localUser,
  });

  const loginMutation = useMutation({
    mutationFn: userAPI.login,
    onSuccess: (data) => {
      if (data.user) {
        // localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.user.token);
        queryClient.setQueryData(["currentUser"], data.user);
        queryClient.invalidateQueries({ queryKey: ["properties"] });
      }
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: userAPI.updateUser,
    onSuccess: (user) => {
      // localStorage.setItem("user", JSON.stringify(user));
      queryClient.setQueryData(["currentUser"], user);
    },
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: userAPI.updatePreferences,
    onSuccess: (user) => {
      // localStorage.setItem("user", JSON.stringify(user));
      queryClient.setQueryData(["currentUser"], user);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: userAPI.logout,
    onSuccess: () => {
      // localStorage.removeItem("user");
      localStorage.removeItem("token");
      queryClient.setQueryData(["currentUser"], null);
    },
  });

  return {
    currentUser,
    isLoading,
    login: loginMutation.mutateAsync,
    isUpdatingUser: updateUserMutation.isPending,
    updateUser: updateUserMutation.mutateAsync,
    updatePreferences: updatePreferencesMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    refetchUser,
  };
};
