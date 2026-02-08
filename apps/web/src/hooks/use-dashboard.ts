'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface DashboardStats {
  totalProperties: number;
  activeReservations: number;
  pendingTasks: number;
  completedToday: number;
}

export interface OccupancyData {
  propertyId: string;
  propertyName: string;
  occupancyRate: number;
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/stats');
      return data.data as DashboardStats;
    },
  });
}

export function useUpcomingTasks() {
  return useQuery({
    queryKey: ['dashboard', 'upcoming-tasks'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/upcoming-tasks');
      return data.data as any[];
    },
  });
}

export function useRecentActivity() {
  return useQuery({
    queryKey: ['dashboard', 'recent-activity'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/recent-activity');
      return data.data as any[];
    },
  });
}

export function useOccupancy() {
  return useQuery({
    queryKey: ['dashboard', 'occupancy'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/occupancy');
      return data.data as OccupancyData[];
    },
  });
}
