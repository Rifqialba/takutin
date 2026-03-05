import { useQuery, useMutation, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Story, ApiResponse } from "@/types";

// Query Keys
export const storyKeys = {
  all: ["stories"] as const,
  lists: () => [...storyKeys.all, "list"] as const,
  list: (filters: string) => [...storyKeys.lists(), { filters }] as const,
  details: () => [...storyKeys.all, "detail"] as const,
  detail: (id: string) => [...storyKeys.details(), id] as const,
  trending: () => [...storyKeys.all, "trending"] as const,
  search: (query: string) => [...storyKeys.all, "search", query] as const,
  author: (username: string) => [...storyKeys.all, "author", username] as const,
};

// Get published stories with pagination
export const useStories = (page: number = 1, limit: number = 10) => {
  return useQuery({
    queryKey: storyKeys.list(`page=${page}&limit=${limit}`),
    queryFn: async () => {
      const response = await api.get<ApiResponse<Story[]>>(`/stories?page=${page}&limit=${limit}`);
      return response.data;
    },
  });
};

// Get infinite stories (for infinite scroll)
export const useInfiniteStories = (limit: number = 10) => {
  return useInfiniteQuery({
    queryKey: storyKeys.lists(),
    queryFn: async ({ pageParam = 1 }) => {
      const response = await api.get<ApiResponse<Story[]>>(`/stories?page=${pageParam}&limit=${limit}`);
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      const { page = 0, totalPages = 0 } = lastPage.meta || {};
      return page < totalPages ? page + 1 : undefined;
    },
    initialPageParam: 1,
  });
};

// Get single story by ID
export const useStory = (id: string) => {
  return useQuery({
    queryKey: storyKeys.detail(id),
    queryFn: async () => {
      const response = await api.get<ApiResponse<Story>>(`/stories/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// Search stories
export const useSearchStories = (query: string, limit: number = 10) => {
  return useQuery({
    queryKey: storyKeys.search(query),
    queryFn: async () => {
      if (!query) return { data: [] };
      const response = await api.get<ApiResponse<Story[]>>(`/stories/search?q=${query}&limit=${limit}`);
      return response.data;
    },
    enabled: !!query && query.length > 2,
  });
};

// Get trending stories
export const useTrendingStories = (limit: number = 5) => {
  return useQuery({
    queryKey: storyKeys.trending(),
    queryFn: async () => {
      const response = await api.get<ApiResponse<Story[]>>(`/stories/trending?limit=${limit}`);
      return response.data.data;
    },
  });
};

// Get stories by author username
export const useStoriesByAuthor = (username: string, page: number = 1, limit: number = 10) => {
  // Hapus @ jika ada di username
  const cleanName = username.replace(/^@/, "");

  return useQuery({
    queryKey: ["stories", "author", cleanName, page],
    queryFn: async () => {
      if (!cleanName) {
        console.log("No username provided");
        return [];
      }

      console.log("Fetching stories for author:", cleanName);

      try {
        // PASTIKAN ENDPOINT INI BENAR
        const response = await api.get(`/stories/author/${cleanName}?page=${page}&limit=${limit}`);
        console.log("Response:", response.data);

        // Data dari API berbentuk { data: { stories: [...], author: {...} } }
        // Sesuaikan dengan struktur response backend
        return response.data.data?.stories || [];
      } catch (error) {
        console.error("Error fetching author stories:", error);
        return [];
      }
    },
    enabled: !!cleanName,
  });
};

// Create story mutation
export const useCreateStory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post("/stories", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: storyKeys.trending() });
    },
  });
};

// Update story mutation
export const useUpdateStory = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await api.put(`/stories/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: storyKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: storyKeys.trending() });
    },
  });
};

// Delete story mutation
export const useDeleteStory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/stories/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: storyKeys.trending() });
    },
  });
};

// Like/Unlike story mutation
export const useLikeStory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (storyId: string) => {
      const response = await api.post(`/stories/${storyId}/like`);
      return response.data;
    },
    onSuccess: (_, storyId) => {
      queryClient.invalidateQueries({ queryKey: storyKeys.detail(storyId) });
      queryClient.invalidateQueries({ queryKey: storyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: storyKeys.trending() });
    },
  });
};
