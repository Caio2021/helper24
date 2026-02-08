'use client';

import { useState } from 'react';
import { Users, Plus, Mail, Phone, Shield, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useUsers, useDeactivateUser } from '@/hooks/use-users';
import { api } from '@/lib/api';

const roleLabels: Record<string, string> = {
  ADMIN: 'Administrador',
  PROPERTY_MANAGER: 'Gerente',
  SERVICE_PROVIDER: 'Prestador',
  OWNER: 'Proprietario',
};

const roleColors: Record<string, string> = {
  ADMIN: 'bg-purple-100 text-purple-700',
  PROPERTY_MANAGER: 'bg-blue-100 text-blue-700',
  SERVICE_PROVIDER: 'bg-green-100 text-green-700',
  OWNER: 'bg-orange-100 text-orange-700',
};

export default function TeamPage() {
  const { data, isLoading } = useUsers(1, 100);
  const deactivateUser = useDeactivateUser();
  const [showInvite, setShowInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', firstName: '', lastName: '', role: 'SERVICE_PROVIDER', password: '' });
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState('');

  const users = data?.data?.data || data?.data || [];

  const handleInvite = async () => {
    if (!inviteForm.email || !inviteForm.firstName || !inviteForm.password) return;
    setInviteError('');
    setInviteLoading(true);
    try {
      await api.post('/auth/register', inviteForm);
      setShowInvite(false);
      setInviteForm({ email: '', firstName: '', lastName: '', role: 'SERVICE_PROVIDER', password: '' });
      window.location.reload();
    } catch (err: any) {
      setInviteError(err.response?.data?.message || 'Erro ao convidar membro');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleDeactivate = (id: string, name: string) => {
    if (confirm(`Desativar ${name}?`)) {
      deactivateUser.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Equipe</h1>
          <p className="text-muted-foreground">Gerencie seus prestadores de servico</p>
        </div>
        <Button onClick={() => setShowInvite(!showInvite)}>
          <Plus className="mr-2 h-4 w-4" />
          Convidar Membro
        </Button>
      </div>

      {showInvite && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>Convidar Novo Membro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {inviteError && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{inviteError}</div>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input
                  placeholder="Nome"
                  value={inviteForm.firstName}
                  onChange={(e) => setInviteForm({ ...inviteForm, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Sobrenome</Label>
                <Input
                  placeholder="Sobrenome"
                  value={inviteForm.lastName}
                  onChange={(e) => setInviteForm({ ...inviteForm, lastName: e.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="email@exemplo.com"
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Senha Inicial</Label>
                <Input
                  type="password"
                  placeholder="Senha"
                  value={inviteForm.password}
                  onChange={(e) => setInviteForm({ ...inviteForm, password: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Funcao</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={inviteForm.role}
                onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
              >
                <option value="SERVICE_PROVIDER">Prestador de Servico</option>
                <option value="PROPERTY_MANAGER">Gerente de Propriedade</option>
                <option value="OWNER">Proprietario</option>
              </select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleInvite} disabled={inviteLoading}>
                {inviteLoading ? 'Convidando...' : 'Convidar'}
              </Button>
              <Button variant="outline" onClick={() => setShowInvite(false)}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : users.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Users className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-semibold">Nenhum membro na equipe</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Convide prestadores de servico para gerenciar suas propriedades
            </p>
            <Button onClick={() => setShowInvite(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Convidar
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {users.map((user: any) => (
            <Card key={user.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium truncate">{user.firstName} {user.lastName}</p>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${roleColors[user.role] || 'bg-gray-100'}`}>
                        {roleLabels[user.role] || user.role}
                      </span>
                    </div>
                    <div className="mt-1 space-y-1">
                      <p className="flex items-center gap-1.5 text-sm text-muted-foreground truncate">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        {user.email}
                      </p>
                      {user.phone && (
                        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Phone className="h-3.5 w-3.5 shrink-0" />
                          {user.phone}
                        </p>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className={`text-xs ${user.isActive ? 'text-green-600' : 'text-red-500'}`}>
                        {user.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                      {user.isActive && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs text-destructive hover:text-destructive"
                          onClick={() => handleDeactivate(user.id, `${user.firstName} ${user.lastName}`)}
                        >
                          <UserX className="mr-1 h-3 w-3" />
                          Desativar
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
