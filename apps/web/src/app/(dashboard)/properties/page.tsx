'use client';

import { Building2, Plus, MapPin, Bed, Bath, Users, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { useProperties, useSyncIcal } from '@/hooks/use-properties';
import { useState } from 'react';

export default function PropertiesPage() {
  const [page] = useState(1);
  const { data, isLoading } = useProperties(page);
  const syncIcal = useSyncIcal();

  const properties = data?.data?.data || data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Propriedades</h1>
          <p className="text-muted-foreground">Gerencie todas as suas propriedades</p>
        </div>
        <Link href="/properties/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nova Propriedade
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-0">
                <div className="h-48 animate-pulse bg-muted" />
                <div className="space-y-2 p-4">
                  <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : properties.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Building2 className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-semibold">Nenhuma propriedade cadastrada</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Adicione sua primeira propriedade para comecar
            </p>
            <Link href="/properties/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Adicionar Propriedade
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((property: any) => (
            <Link key={property.id} href={`/properties/${property.id}`}>
              <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                <div className="h-48 bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center">
                  <Building2 className="h-16 w-16 text-blue-300" />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg truncate">{property.name}</h3>
                  <p className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {property.city}, {property.state}
                  </p>
                  <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Bed className="h-3.5 w-3.5" /> {property.bedroomCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath className="h-3.5 w-3.5" /> {property.bathroomCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {property.maxGuests}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex gap-2 text-xs">
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-blue-700">
                        {property._count?.reservations || 0} reservas
                      </span>
                      <span className="rounded-full bg-orange-100 px-2 py-0.5 text-orange-700">
                        {property._count?.tasks || 0} tarefas
                      </span>
                    </div>
                    {property.icalUrl && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={(e) => {
                          e.preventDefault();
                          syncIcal.mutate(property.id);
                        }}
                        title="Sincronizar iCal"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${syncIcal.isPending ? 'animate-spin' : ''}`} />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
