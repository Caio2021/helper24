'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/lib/api';

const propertySchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  address: z.string().min(5, 'Endereco obrigatorio'),
  city: z.string().min(2, 'Cidade obrigatoria'),
  state: z.string().min(2, 'Estado obrigatorio'),
  zipCode: z.string().min(5, 'CEP obrigatorio'),
  description: z.string().optional(),
  bedroomCount: z.coerce.number().min(0).default(1),
  bathroomCount: z.coerce.number().min(0).default(1),
  maxGuests: z.coerce.number().min(1).default(2),
  propertyType: z.string().default('apartment'),
  icalUrl: z.string().url().optional().or(z.literal('')),
});

type PropertyForm = z.infer<typeof propertySchema>;

export default function NewPropertyPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PropertyForm>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      bedroomCount: 1,
      bathroomCount: 1,
      maxGuests: 2,
      propertyType: 'apartment',
    },
  });

  const onSubmit = async (data: PropertyForm) => {
    setError('');
    setIsLoading(true);
    try {
      await api.post('/properties', {
        ...data,
        icalUrl: data.icalUrl || undefined,
      });
      router.push('/properties');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Erro ao criar propriedade.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/properties">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Nova Propriedade</h1>
          <p className="text-muted-foreground">
            Cadastre uma nova propriedade no sistema
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informacoes da Propriedade</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Nome da Propriedade</Label>
              <Input id="name" placeholder="Ex: Apartamento Copacabana" {...register('name')} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="address">Endereco</Label>
                <Input id="address" placeholder="Rua, numero" {...register('address')} />
                {errors.address && <p className="text-sm text-destructive">{errors.address.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Cidade</Label>
                <Input id="city" placeholder="Sao Paulo" {...register('city')} />
                {errors.city && <p className="text-sm text-destructive">{errors.city.message}</p>}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="state">Estado</Label>
                <Input id="state" placeholder="SP" {...register('state')} />
                {errors.state && <p className="text-sm text-destructive">{errors.state.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="zipCode">CEP</Label>
                <Input id="zipCode" placeholder="00000-000" {...register('zipCode')} />
                {errors.zipCode && <p className="text-sm text-destructive">{errors.zipCode.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="propertyType">Tipo</Label>
                <Input id="propertyType" placeholder="apartment" {...register('propertyType')} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="bedroomCount">Quartos</Label>
                <Input id="bedroomCount" type="number" min={0} {...register('bedroomCount')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bathroomCount">Banheiros</Label>
                <Input id="bathroomCount" type="number" min={0} {...register('bathroomCount')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxGuests">Max. Hospedes</Label>
                <Input id="maxGuests" type="number" min={1} {...register('maxGuests')} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descricao (opcional)</Label>
              <Input id="description" placeholder="Descricao do imovel" {...register('description')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="icalUrl">URL iCal do Airbnb (opcional)</Label>
              <Input
                id="icalUrl"
                placeholder="https://www.airbnb.com/calendar/ical/..."
                {...register('icalUrl')}
              />
              <p className="text-xs text-muted-foreground">
                Encontre no Airbnb: Calendario &gt; Exportar Calendario
              </p>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Criando...' : 'Criar Propriedade'}
              </Button>
              <Link href="/properties">
                <Button type="button" variant="outline">Cancelar</Button>
              </Link>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
