import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from "axios";
import { User } from "./types/user";

const API_BASE_URL = "/api";

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status?: number;
}

// Create an Axios instance with default config
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // You can add auth tokens or other headers here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      const responseData = error.response.data as any;
      return Promise.reject({
        data: responseData,
        status: error.response.status,
        error: responseData?.error || "Request failed",
      });
    } else if (error.request) {
      // The request was made but no response was received
      return Promise.reject({
        error: "No response from server",
        status: 503, // Service Unavailable
      });
    } else {
      // Something happened in setting up the request that triggered an Error
      return Promise.reject({
        error: error.message || "Request setup failed",
        status: 400, // Bad Request
      });
    }
  }
);

// Generic API request function
export async function fetchApi<T = any>(
  endpoint: string,
  config: AxiosRequestConfig = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await apiClient<T>({
      url: endpoint,
      ...config,
      headers: {
        "Content-Type": "application/json",
        ...config.headers,
      },
    });

    return {
      data: response.data as T,
      status: response.status,
    };
  } catch (error: any) {
    // Handle errors from the interceptor
    console.log("API Error:", error);
    return {
      error:
        error?.error ||
        (error instanceof Error ? error.message : "An unknown error occurred"),
      status: error?.status || 500,
      data: error?.data,
    };
  }
}

// Types
export interface Flat {
  _id?: string;
  location: string;
  roomType: string;
  rent: number;
  occupancy: string;
  highlights: string[];
  pgInterest: string;
  teamInterest: string;
  mobileVisible: string;
  description: string;
  userId: User;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const flatsApi = {
  // Get all flats with optional query parameters
  getAll: async (
    query?: Record<string, any>
  ): Promise<ApiResponse<{ flats: Flat[] }>> => {
    return fetchApi<{ flats: Flat[] }>("/flats", {
      method: "GET",
      params: query,
    });
  },

  // Get a single flat by ID
  getById: async (id: string): Promise<ApiResponse<{ flat: Flat }>> => {
    return fetchApi<{ flat: Flat }>(`/flats/${id}`, {
      method: "GET",
    });
  },

  // Create a new flat
  create: async (
    flatData: Omit<
      Flat,
      "_id" | "userId" | "isActive" | "createdAt" | "updatedAt"
    >
  ): Promise<ApiResponse<{ flat: Flat }>> => {
    return fetchApi<{ flat: Flat }>("/flats", {
      method: "POST",
      data: flatData,
    });
  },

  // Update a flat
  update: async (
    id: string,
    flatData: Partial<Omit<Flat, "_id" | "userId" | "createdAt">>
  ): Promise<ApiResponse<{ flat: Flat }>> => {
    return fetchApi<{ flat: Flat }>(`/flats/${id}`, {
      method: "PUT",
      data: flatData,
    });
  },

  // Delete a flat (soft delete)
  delete: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    return fetchApi<{ message: string }>(`/flats/${id}`, {
      method: "DELETE",
    });
  },

  // Toggle active status
  toggleStatus: async (
    id: string,
    isActive: boolean
  ): Promise<ApiResponse<{ flat: Flat }>> => {
    return fetchApi<{ flat: Flat }>(`/flats/${id}/status`, {
      method: "PATCH",
      data: { isActive },
    });
  },
};

export const authApi = {
  // Login with credentials
  login: async (credentials: {
    email: string;
    password: string;
  }): Promise<ApiResponse<{ user: any; token: string }>> => {
    return fetchApi<{ user: any; token: string }>("/auth/login", {
      method: "POST",
      data: credentials,
    });
  },

  // Sign up new user
  signup: async (userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<{ user: any; token: string }>> => {
    return fetchApi<{ user: any; token: string }>("/auth/signup", {
      method: "POST",
      data: userData,
    });
  },

  // Get current user
  getMe: async (): Promise<ApiResponse<{ user: any }>> => {
    return fetchApi("/auth/me");
  },

  // Logout
  logout: async (): Promise<ApiResponse<{ message: string }>> => {
    return fetchApi("/auth/logout", {
      method: "POST",
    });
  },
};
