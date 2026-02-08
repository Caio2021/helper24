'use client';

import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/providers/auth-provider';
import { NotificationDropdown } from '@/components/notifications/notification-dropdown';

export function Header() {
  const { user, logout } = useAuth();

  const initials = user
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : 'U';

  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-6">
      <div>
        <h2 className="text-lg font-semibold">
          Bem-vindo, {user?.firstName || 'Usuario'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {user?.role === 'ADMIN'
            ? 'Administrador'
            : user?.role === 'PROPERTY_MANAGER'
              ? 'Gerente de Propriedades'
              : user?.role === 'SERVICE_PROVIDER'
                ? 'Prestador de Servicos'
                : 'Proprietario'}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <NotificationDropdown />

        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>

          <div className="hidden sm:block">
            <p className="text-sm font-medium">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            title="Sair"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
