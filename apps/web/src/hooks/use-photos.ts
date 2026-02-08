'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface Photo {
  id: string;
  url: string;
  caption?: string;
  taskId?: string;
  checklistItemId?: string;
  isVerified?: boolean;
  verificationNote?: string;
  createdAt: string;
  uploadedBy?: { id: string; firstName: string; lastName: string };
}

export function useTaskPhotos(taskId: string) {
  return useQuery({
    queryKey: ['photos', 'task', taskId],
    queryFn: async () => {
      const { data } = await api.get(`/photos/task/${taskId}`);
      return (data.data || data) as Photo[];
    },
    enabled: !!taskId,
  });
}

export function useUploadPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { file: File; taskId: string; checklistItemId?: string; caption?: string }) => {
      const formData = new FormData();
      formData.append('file', params.file);
      formData.append('taskId', params.taskId);
      if (params.checklistItemId) formData.append('checklistItemId', params.checklistItemId);
      if (params.caption) formData.append('caption', params.caption);
      const { data } = await api.post('/photos/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['photos', 'task', variables.taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', variables.taskId] });
    },
  });
}

export function useVerifyPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; isVerified: boolean; verificationNote?: string }) => {
      const { data } = await api.patch(`/photos/${params.id}/verify`, {
        isVerified: params.isVerified,
        verificationNote: params.verificationNote,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photos'] });
    },
  });
}
