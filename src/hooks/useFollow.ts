import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { User } from '@/types';

// Helper function to clean username (remove @ if exists)
const cleanUsername = (username: string) => {
  return username.replace(/^@/, '');
};

// Check if following
export const useIsFollowing = (username: string) => {
  const cleanName = cleanUsername(username);
  
  return useQuery({
    queryKey: ['follow', 'status', cleanName],
    queryFn: async () => {
      if (!cleanName) return false;
      const response = await api.get<{ data: { isFollowing: boolean } }>(
        `/follow/${cleanName}/is-following`
      );
      return response.data.data.isFollowing;
    },
    enabled: !!cleanName,
  });
};

// Get followers
export const useFollowers = (username: string) => {
  const cleanName = cleanUsername(username);
  
  return useQuery({
    queryKey: ['follow', 'followers', cleanName],
    queryFn: async () => {
      if (!cleanName) return [];
      const response = await api.get<{ data: User[] }>(`/follow/${cleanName}/followers`);
      return response.data.data;
    },
    enabled: !!cleanName,
  });
};

// Get following
export const useFollowing = (username: string) => {
  const cleanName = cleanUsername(username);
  
  return useQuery({
    queryKey: ['follow', 'following', cleanName],
    queryFn: async () => {
      if (!cleanName) return [];
      const response = await api.get<{ data: User[] }>(`/follow/${cleanName}/following`);
      return response.data.data;
    },
    enabled: !!cleanName,
  });
};

// Follow user mutation
export const useFollowUser = (username: string) => {
  const queryClient = useQueryClient();
  const cleanName = cleanUsername(username);
  
  return useMutation({
    mutationFn: async () => {
      const response = await api.post(`/follow/${cleanName}/follow`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['follow', 'status', cleanName] });
      queryClient.invalidateQueries({ queryKey: ['follow', 'followers', cleanName] });
      queryClient.invalidateQueries({ queryKey: ['follow', 'following', cleanName] });
    },
  });
};

// Unfollow user mutation
export const useUnfollowUser = (username: string) => {
  const queryClient = useQueryClient();
  const cleanName = cleanUsername(username);
  
  return useMutation({
    mutationFn: async () => {
      const response = await api.delete(`/follow/${cleanName}/follow`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['follow', 'status', cleanName] });
      queryClient.invalidateQueries({ queryKey: ['follow', 'followers', cleanName] });
      queryClient.invalidateQueries({ queryKey: ['follow', 'following', cleanName] });
    },
  });
};