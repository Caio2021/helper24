'use client';

import { useState, useMemo, useCallback } from 'react';
import { CalendarDays, Plus, List } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, dateFnsLocalizer, type Event } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, startOfMonth, endOfMonth, addMonths, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useCalendarReservations } from '@/hooks/use-reservations';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = { 'pt-BR': ptBR };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

const propertyColors = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316',
];

export default function ReservationsPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'calendar' | 'list'>('calendar');

  const startDate = format(subMonths(startOfMonth(currentDate), 1), 'yyyy-MM-dd');
  const endDate = format(addMonths(endOfMonth(currentDate), 1), 'yyyy-MM-dd');

  const { data: reservations, isLoading } = useCalendarReservations(startDate, endDate);

  const propertyColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    let idx = 0;
    reservations?.forEach((r) => {
      if (r.propertyId && !map[r.propertyId]) {
        map[r.propertyId] = propertyColors[idx % propertyColors.length];
        idx++;
      }
    });
    return map;
  }, [reservations]);

  const events: Event[] = useMemo(() => {
    if (!reservations) return [];
    return reservations.map((r) => ({
      title: `${r.guestName || 'Reserva'} - ${r.property?.name || ''}`,
      start: new Date(r.checkIn),
      end: new Date(r.checkOut),
      resource: r,
    }));
  }, [reservations]);

  const eventStyleGetter = useCallback(
    (event: Event) => {
      const reservation = event.resource as any;
      const color = propertyColorMap[reservation?.propertyId] || '#3b82f6';
      return {
        style: {
          backgroundColor: color,
          borderRadius: '4px',
          opacity: 0.9,
          color: 'white',
          border: 'none',
          fontSize: '12px',
        },
      };
    },
    [propertyColorMap],
  );

  const messages = {
    today: 'Hoje',
    previous: 'Anterior',
    next: 'Proximo',
    month: 'Mes',
    week: 'Semana',
    day: 'Dia',
    agenda: 'Agenda',
    noEventsInRange: 'Sem reservas neste periodo',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reservas</h1>
          <p className="text-muted-foreground">Visualize e gerencie todas as reservas</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === 'calendar' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('calendar')}
          >
            <CalendarDays className="mr-2 h-4 w-4" />
            Calendario
          </Button>
          <Button
            variant={view === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('list')}
          >
            <List className="mr-2 h-4 w-4" />
            Lista
          </Button>
        </div>
      </div>

      {view === 'calendar' ? (
        <Card>
          <CardContent className="p-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : (
              <div style={{ height: 600 }}>
                <Calendar
                  localizer={localizer}
                  events={events}
                  startAccessor="start"
                  endAccessor="end"
                  date={currentDate}
                  onNavigate={setCurrentDate}
                  eventPropGetter={eventStyleGetter}
                  messages={messages}
                  culture="pt-BR"
                  views={['month', 'week', 'agenda']}
                  popup
                />
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Lista de Reservas</CardTitle>
          </CardHeader>
          <CardContent>
            {!reservations || reservations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <CalendarDays className="mb-4 h-12 w-12" />
                <p className="text-sm">Nenhuma reserva encontrada</p>
              </div>
            ) : (
              <div className="space-y-2">
                {reservations.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{r.guestName || 'Hospede'}</p>
                      <p className="text-sm text-muted-foreground">{r.property?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">
                        {format(new Date(r.checkIn), 'dd/MM/yyyy')} - {format(new Date(r.checkOut), 'dd/MM/yyyy')}
                      </p>
                      <span className={`text-xs rounded-full px-2 py-0.5 ${
                        r.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                        r.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {r.status === 'CONFIRMED' ? 'Confirmada' : r.status === 'CANCELLED' ? 'Cancelada' : r.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
