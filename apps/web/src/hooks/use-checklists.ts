'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface ChecklistTemplate {
  id: string;
  name: string;
  description?: string;
  taskType: string;
  propertyId?: string;
  isDefault: boolean;
  createdAt: string;
  items?: ChecklistTemplateItem[];
  _count?: { items: number };
}

export interface ChecklistTemplateItem {
  id: string;
  title: string;
  description?: string;
  sortOrder: number;
  requiresPhoto: boolean;
  category?: string;
}

export function useChecklistTemplates(propertyId?: string) {
  return useQuery({
    queryKey: ['checklists', propertyId],
    queryFn: async () => {
      let url = '/checklists/templates';
      if (propertyId) url += `?propertyId=${propertyId}`;
      const { data } = await api.get(url);
      return data.data as ChecklistTemplate[];
    },
  });
}

export function useChecklistTemplate(id: string) {
  return useQuery({
    queryKey: ['checklists', id],
    queryFn: async () => {
      const { data } = await api.get(`/checklists/templates/${id}`);
      return data.data as ChecklistTemplate;
    },
    enabled: !!id,
  });
}

export function useCreateChecklist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (checklistData: any) => {
      const { data } = await api.post('/checklists/templates', checklistData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklists'] });
    },
  });
}

export function useAddChecklistItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ templateId, ...itemData }: any) => {
      const { data } = await api.post(`/checklists/templates/${templateId}/items`, itemData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklists'] });
    },
  });
}

export function useDeleteChecklist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/checklists/templates/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklists'] });
    },
  });
}
