'use client';

import { ArrowLeft, Link2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function IntegrationsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Integracoes</h1>
          <p className="text-muted-foreground">
            Conecte suas plataformas de reservas
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Airbnb (via iCal)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            A sincronizacao com o Airbnb e feita atraves da URL do calendario iCal.
            Configure a URL na pagina de cada propriedade para sincronizar reservas automaticamente
            a cada 30 minutos.
          </p>
          <Link href="/properties">
            <Button variant="outline">Ir para Propriedades</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
