'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface Reservation {
  id: string;
  propertyId: string;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  guestCount?: number;
  checkIn: string;
  checkOut: string;
  status: string;
  source: string;
  externalId?: string;
  notes?: string;
  totalAmount?: number;
  currency: string;
  property?: { id: string; name: string; address?: string; city?: string };
}

export function useReservations(page = 1, limit = 20, propertyId?: string) {
  return useQuery({
    queryKey: ['reservations', page, limit, propertyId],
    queryFn: async () => {
      let url = `/reservations?page=${page}&limit=${limit}`;
      if (propertyId) url += `&propertyId=${propertyId}`;
      const { data } = await api.get(url);
      return data;
    },
  });
}

export function useCalendarReservations(startDate: string, endDate: string, propertyId?: string) {
  return useQuery({
    queryKey: ['reservations', 'calendar', startDate, endDate, propertyId],
    queryFn: async () => {
      let url = `/reservations/calendar?startDate=${startDate}&endDate=${endDate}`;
      if (propertyId) url += `&propertyId=${propertyId}`;
      const { data } = await api.get(url);
      return data.data as Reservation[];
    },
    enabled: !!startDate && !!endDate,
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reservationData: any) => {
      const { data } = await api.post('/reservations', reservationData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
  });
}
