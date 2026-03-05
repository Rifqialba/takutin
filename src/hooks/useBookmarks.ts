import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Story } from "@/types";

// Get user's bookmarks
export const useBookmarks = () => {
  return useQuery({
    queryKey: ["bookmarks"],
    queryFn: async () => {
      const response = await api.get<{ data: Story[] }>("/bookmarks");
      return response.data.data;
    },
  });
};

// Check if story is bookmarked
export const useIsBookmarked = (storyId: string) => {
  return useQuery({
    queryKey: ["bookmarks", "status", storyId],
    queryFn: async () => {
      const response = await api.get<{ data: boolean }>(`/bookmarks/stories/${storyId}/status`);
      return response.data.data;
    },
    enabled: !!storyId,
  });
};

// Add bookmark
export const useAddBookmark = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (storyId: string) => {
      const response = await api.post(`/bookmarks/stories/${storyId}`);
      return response.data;
    },
    onSuccess: (_, storyId) => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      queryClient.invalidateQueries({ queryKey: ["bookmarks", "status", storyId] });
    },
  });
};

// Remove bookmark
export const useRemoveBookmark = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (storyId: string) => {
      const response = await api.delete(`/bookmarks/stories/${storyId}`);
      return response.data;
    },
    onSuccess: (_, storyId) => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      queryClient.invalidateQueries({ queryKey: ["bookmarks", "status", storyId] });
    },
  });
};
