'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface Report {
  id: string;
  title: string;
  type: string;
  data: any;
  periodStart: string;
  periodEnd: string;
  createdAt: string;
  generator?: { firstName: string; lastName: string };
}

export function useReports(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['reports', page, limit],
    queryFn: async () => {
      const { data } = await api.get(`/reports?page=${page}&limit=${limit}`);
      return data;
    },
  });
}

export function useReport(id: string) {
  return useQuery({
    queryKey: ['reports', id],
    queryFn: async () => {
      const { data } = await api.get(`/reports/${id}`);
      return data.data as Report;
    },
    enabled: !!id,
  });
}

export function useGenerateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { type: string; periodStart: string; periodEnd: string }) => {
      const { data } = await api.post('/reports/generate', params);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}
