'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, MapPin, Bed, Bath, Users, RefreshCw, Calendar, ClipboardList,
  Home, ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { useProperty, useUpdateProperty, useSyncIcal } from '@/hooks/use-properties';
import { useCalendarReservations } from '@/hooks/use-reservations';
import { useTasks } from '@/hooks/use-tasks';
import { format, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const tabItems = [
  { id: 'info', label: 'Informacoes', icon: Home },
  { id: 'reservations', label: 'Reservas', icon: Calendar },
  { id: 'tasks', label: 'Tarefas', icon: ClipboardList },
  { id: 'ical', label: 'iCal', icon: RefreshCw },
];

const statusColors: Record<string, string> = {
  CONFIRMED: 'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const taskStatusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  ASSIGNED: 'Atribuida',
  IN_PROGRESS: 'Em Andamento',
  COMPLETED: 'Concluida',
  VERIFIED: 'Verificada',
};

export default function PropertyDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [activeTab, setActiveTab] = useState('info');

  const { data: property, isLoading } = useProperty(id);
  const updateProperty = useUpdateProperty();
  const syncIcal = useSyncIcal();

  const now = new Date();
  const startDate = format(subMonths(now, 1), 'yyyy-MM-dd');
  const endDate = format(addMonths(now, 3), 'yyyy-MM-dd');
  const { data: reservations } = useCalendarReservations(startDate, endDate, id);
  const { data: tasksData } = useTasks(1, 50, { propertyId: id });
  const propertyTasks = tasksData?.data?.data || tasksData?.data || [];

  const [icalUrl, setIcalUrl] = useState('');
  const [icalSaving, setIcalSaving] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p>Propriedade nao encontrada</p>
        <Link href="/properties">
          <Button variant="outline" className="mt-4">Voltar</Button>
        </Link>
      </div>
    );
  }

  const handleSaveIcal = async () => {
    const url = icalUrl || property.icalUrl || '';
    if (!url) return;
    setIcalSaving(true);
    try {
      await updateProperty.mutateAsync({ id, icalUrl: url });
    } finally {
      setIcalSaving(false);
    }
  };

  const handleSync = () => {
    syncIcal.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/properties">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{property.name}</h1>
          <p className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {property.address}, {property.city} - {property.state}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Bed className="h-4 w-4" /> {property.bedroomCount}
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Bath className="h-4 w-4" /> {property.bathroomCount}
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Users className="h-4 w-4" /> {property.maxGuests}
          </div>
        </div>
      </div>

      <div className="flex gap-1 border-b">
        {tabItems.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'info' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Detalhes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Tipo</p>
                  <p className="capitalize">{property.propertyType}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">CEP</p>
                  <p>{property.zipCode}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Quartos</p>
                  <p>{property.bedroomCount}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Banheiros</p>
                  <p>{property.bathroomCount}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Max. Hospedes</p>
                  <p>{property.maxGuests}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <p className={property.isActive ? 'text-green-600' : 'text-red-500'}>
                    {property.isActive ? 'Ativa' : 'Inativa'}
                  </p>
                </div>
              </div>
              {property.description && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Descricao</p>
                    <p className="mt-1">{property.description}</p>
                  </div>
                </>
              )}
              {property.airbnbListingId && (
                <div className="flex items-center gap-2">
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Airbnb ID: {property.airbnbListingId}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Gerente</CardTitle>
              </CardHeader>
              <CardContent>
                {property.manager ? (
                  <div>
                    <p className="font-medium">{property.manager.firstName} {property.manager.lastName}</p>
                    <p className="text-sm text-muted-foreground">{property.manager.email}</p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Sem gerente atribuido</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Estatisticas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Reservas</span>
                  <span className="font-medium">{property._count?.reservations || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Tarefas</span>
                  <span className="font-medium">{property._count?.tasks || 0}</span>
                </div>
              </CardContent>
            </Card>

            {property.amenities && property.amenities.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Comodidades</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map((a) => (
                      <span key={a.id} className="rounded-full bg-muted px-3 py-1 text-xs">
                        {a.name}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {activeTab === 'reservations' && (
        <Card>
          <CardHeader>
            <CardTitle>Reservas</CardTitle>
          </CardHeader>
          <CardContent>
            {!reservations || reservations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Calendar className="mb-4 h-12 w-12" />
                <p className="text-sm">Nenhuma reserva encontrada</p>
              </div>
            ) : (
              <div className="space-y-2">
                {reservations.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{r.guestName || 'Hospede'}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(r.checkIn), 'dd/MM/yyyy')} - {format(new Date(r.checkOut), 'dd/MM/yyyy')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {r.totalAmount && (
                        <span className="text-sm font-medium">
                          R$ {Number(r.totalAmount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 text-xs ${statusColors[r.status] || 'bg-gray-100'}`}>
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

      {activeTab === 'tasks' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Tarefas</CardTitle>
            <Link href="/tasks">
              <Button variant="outline" size="sm">Ver Kanban</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {propertyTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <ClipboardList className="mb-4 h-12 w-12" />
                <p className="text-sm">Nenhuma tarefa para esta propriedade</p>
              </div>
            ) : (
              <div className="space-y-2">
                {propertyTasks.map((task: any) => (
                  <Link key={task.id} href={`/tasks/${task.id}`}>
                    <div className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent transition-colors">
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(task.scheduledDate), 'dd/MM/yyyy', { locale: ptBR })}
                        </p>
                      </div>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                        {taskStatusLabels[task.status] || task.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'ical' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              Sincronizacao iCal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Configure a URL do iCal do Airbnb para sincronizar reservas automaticamente a cada 30 minutos.
            </p>
            <div className="space-y-2">
              <Label>URL do iCal</Label>
              <Input
                placeholder="https://www.airbnb.com/calendar/ical/..."
                defaultValue={property.icalUrl || ''}
                onChange={(e) => setIcalUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Encontre no Airbnb: Calendario &gt; Disponibilidade &gt; Exportar Calendario
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSaveIcal} disabled={icalSaving}>
                {icalSaving ? 'Salvando...' : 'Salvar URL'}
              </Button>
              {property.icalUrl && (
                <Button variant="outline" onClick={handleSync} disabled={syncIcal.isPending}>
                  <RefreshCw className={`mr-2 h-4 w-4 ${syncIcal.isPending ? 'animate-spin' : ''}`} />
                  {syncIcal.isPending ? 'Sincronizando...' : 'Sincronizar Agora'}
                </Button>
              )}
            </div>
            {syncIcal.isSuccess && (
              <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">
                Sincronizacao concluida com sucesso!
              </div>
            )}
            {syncIcal.isError && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                Erro ao sincronizar. Verifique a URL do iCal.
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
