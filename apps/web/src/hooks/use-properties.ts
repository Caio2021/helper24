'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface Property {
  id: string;
  name: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  bedroomCount: number;
  bathroomCount: number;
  maxGuests: number;
  propertyType: string;
  icalUrl?: string;
  airbnbListingId?: string;
  isActive: boolean;
  createdAt: string;
  photos?: { id: string; url: string; caption?: string }[];
  amenities?: { id: string; name: string; category?: string }[];
  manager?: { id: string; firstName: string; lastName: string; email: string };
  _count?: { reservations: number; tasks: number };
}

export function useProperties(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['properties', page, limit],
    queryFn: async () => {
      const { data } = await api.get(`/properties?page=${page}&limit=${limit}`);
      return data;
    },
  });
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: ['properties', id],
    queryFn: async () => {
      const { data } = await api.get(`/properties/${id}`);
      return data.data as Property;
    },
    enabled: !!id,
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (propertyData: any) => {
      const { data } = await api.post('/properties', propertyData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const res = await api.patch(`/properties/${id}`, data);
      return res.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['properties', variables.id] });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/properties/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
}

export function useSyncIcal() {
  return useMutation({
    mutationFn: async (propertyId: string) => {
      const { data } = await api.post(`/reservations/sync/${propertyId}`);
      return data;
    },
  });
}
