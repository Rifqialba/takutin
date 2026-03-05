import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Comment } from '@/types';
import { storyKeys } from './useStories';

// Get comments for a story
export const useComments = (storyId: string) => {
  return useQuery({
    queryKey: ['comments', storyId],
    queryFn: async () => {
      if (!storyId) return [];
      const response = await api.get<{ data: Comment[] }>(`/stories/${storyId}/comments`);
      return response.data.data;
    },
    enabled: !!storyId,
  });
};

// Add comment mutation
export const useAddComment = (storyId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (content: string) => {
      const response = await api.post(`/stories/${storyId}/comments`, { content });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', storyId] });
      queryClient.invalidateQueries({ queryKey: storyKeys.detail(storyId) });
    },
  });
};

// Update comment mutation
export const useUpdateComment = (commentId: string, storyId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (content: string) => {
      const response = await api.put(`/stories/comments/${commentId}`, { content });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', storyId] });
    },
  });
};

// Delete comment mutation
export const useDeleteComment = (storyId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (commentId: string) => {
      const response = await api.delete(`/stories/comments/${commentId}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', storyId] });
      queryClient.invalidateQueries({ queryKey: storyKeys.detail(storyId) });
    },
  });
};