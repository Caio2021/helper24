'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface Task {
  id: string;
  title: string;
  description?: string;
  type: string;
  status: string;
  priority: string;
  propertyId: string;
  scheduledDate: string;
  scheduledTime?: string;
  estimatedMinutes?: number;
  startedAt?: string;
  completedAt?: string;
  verifiedAt?: string;
  isAutomated: boolean;
  property?: { id: string; name: string };
  assignments?: { user: { id: string; firstName: string; lastName: string } }[];
  checklist?: { items: ChecklistItem[] };
  _count?: { photos: number };
}

export interface ChecklistItem {
  id: string;
  title: string;
  description?: string;
  status: string;
  requiresPhoto: boolean;
  sortOrder: number;
  completedAt?: string;
  photos?: { id: string; url: string }[];
}

export function useTasks(page = 1, limit = 50, filters: { status?: string; propertyId?: string; type?: string } = {}) {
  return useQuery({
    queryKey: ['tasks', page, limit, filters],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (filters.status) params.set('status', filters.status);
      if (filters.propertyId) params.set('propertyId', filters.propertyId);
      if (filters.type) params.set('type', filters.type);
      const { data } = await api.get(`/tasks?${params}`);
      return data;
    },
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: ['tasks', id],
    queryFn: async () => {
      const { data } = await api.get(`/tasks/${id}`);
      return data.data as Task;
    },
    enabled: !!id,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (taskData: any) => {
      const { data } = await api.post('/tasks', taskData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, action }: { id: string; action: 'start' | 'complete' | 'verify' }) => {
      const { data } = await api.patch(`/tasks/${id}/${action}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useAssignTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ taskId, userIds }: { taskId: string; userIds: string[] }) => {
      const { data } = await api.post(`/tasks/${taskId}/assign`, { userIds });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
