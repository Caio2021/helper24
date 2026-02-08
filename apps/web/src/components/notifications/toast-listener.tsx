'use client';

import { useEffect, useRef } from 'react';
import { useSocket } from '@/providers/socket-provider';
import { useToast } from '@/components/ui/toast';

const eventMessages: Record<string, { title: string; type: 'info' | 'success' | 'warning' }> = {
  'task:assigned': { title: 'Nova tarefa atribuida', type: 'info' },
  'task:completed': { title: 'Tarefa concluida', type: 'success' },
  'reservation:new': { title: 'Nova reserva recebida', type: 'info' },
  'notification': { title: 'Nova notificacao', type: 'info' },
};

export function ToastListener() {
  const { lastEvent } = useSocket();
  const { addToast } = useToast();
  const processedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!lastEvent) return;

    const eventKey = `${lastEvent.event}-${JSON.stringify(lastEvent.data)}`;
    if (processedRef.current === eventKey) return;
    processedRef.current = eventKey;

    const config = eventMessages[lastEvent.event];
    if (config) {
      addToast({
        title: config.title,
        message: lastEvent.data?.title || lastEvent.data?.message || '',
        type: config.type,
      });
    }
  }, [lastEvent, addToast]);

  return null;
}
