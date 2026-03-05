import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Cookies from "js-cookie";
import { User, AuthResponse, LoginCredentials, RegisterCredentials } from "@/types";

// Query Keys
export const authKeys = {
  all: ["auth"] as const,
  user: () => [...authKeys.all, "user"] as const,
};

// Get current user
export const useUser = () => {
  return useQuery({
    queryKey: authKeys.user(),
    queryFn: async () => {
      const token = Cookies.get("accessToken");
      if (!token) return null;

      try {
        const response = await api.get<{ data: User }>("/auth/me");
        return response.data.data;
      } catch (error) {
        Cookies.remove("accessToken");
        Cookies.remove("refreshToken");
        return null;
      }
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

// Login mutation
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await api.post<{ data: AuthResponse }>("/auth/login", credentials);
      return response.data.data;
    },
    onSuccess: (data) => {
      Cookies.set("accessToken", data.accessToken, { expires: 7 });
      Cookies.set("refreshToken", data.refreshToken, { expires: 30 });
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
    },
  });
};

// Register mutation - TAMBAHKAN BIO
export const useRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: RegisterCredentials & { bio?: string }) => {
      console.log("Sending registration with bio:", credentials.bio);
      const response = await api.post<{ data: AuthResponse }>("/auth/register", credentials);
      return response.data.data;
    },
    onSuccess: (data) => {
      Cookies.set("accessToken", data.accessToken, { expires: 7 });
      Cookies.set("refreshToken", data.refreshToken, { expires: 30 });
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
    },
  });
};

// Logout
export const useLogout = () => {
  const queryClient = useQueryClient();

  return () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    queryClient.invalidateQueries({ queryKey: authKeys.user() });
    window.location.href = "/";
  };
};

// Update profile mutation
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<User>) => {
      const response = await api.put("/auth/profile", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
    },
  });
};
