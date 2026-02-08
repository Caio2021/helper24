'use client';

import { useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, Clock, MapPin, CalendarDays, User, CheckCircle2,
  Play, CircleCheck, ShieldCheck, Camera, Upload, CheckCheck, X, ImageIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { useTask, useUpdateTaskStatus, type ChecklistItem } from '@/hooks/use-tasks';
import { useTaskPhotos, useUploadPhoto, useVerifyPhoto, type Photo } from '@/hooks/use-photos';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const statusConfig: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pendente', color: 'bg-gray-100 text-gray-700' },
  ASSIGNED: { label: 'Atribuida', color: 'bg-blue-100 text-blue-700' },
  IN_PROGRESS: { label: 'Em Andamento', color: 'bg-yellow-100 text-yellow-700' },
  COMPLETED: { label: 'Concluida', color: 'bg-green-100 text-green-700' },
  VERIFIED: { label: 'Verificada', color: 'bg-emerald-100 text-emerald-700' },
};

const priorityConfig: Record<string, { label: string; color: string }> = {
  LOW: { label: 'Baixa', color: 'bg-gray-100 text-gray-700' },
  MEDIUM: { label: 'Media', color: 'bg-blue-100 text-blue-700' },
  HIGH: { label: 'Alta', color: 'bg-orange-100 text-orange-700' },
  URGENT: { label: 'Urgente', color: 'bg-red-100 text-red-700' },
};

const typeLabels: Record<string, string> = {
  CLEANING: 'Limpeza',
  DEEP_CLEANING: 'Limpeza Profunda',
  MAINTENANCE: 'Manutencao',
  INSPECTION: 'Inspecao',
  LAUNDRY: 'Lavanderia',
  RESTOCKING: 'Reposicao',
  OTHER: 'Outro',
};

export default function TaskDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: task, isLoading } = useTask(id);
  const updateStatus = useUpdateTaskStatus();
  const { data: photos = [] } = useTaskPhotos(id);
  const uploadPhoto = useUploadPhoto();
  const verifyPhoto = useVerifyPhoto();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p>Tarefa nao encontrada</p>
        <Link href="/tasks">
          <Button variant="outline" className="mt-4">Voltar</Button>
        </Link>
      </div>
    );
  }

  const status = statusConfig[task.status] || { label: task.status, color: 'bg-gray-100' };
  const priority = priorityConfig[task.priority] || { label: task.priority, color: 'bg-gray-100' };
  const checklistItems: ChecklistItem[] = task.checklist?.items || [];
  const completedItems = checklistItems.filter((i) => i.status === 'COMPLETED').length;

  const canStart = task.status === 'ASSIGNED';
  const canComplete = task.status === 'IN_PROGRESS';
  const canVerify = task.status === 'COMPLETED';

  const handleAction = (action: 'start' | 'complete' | 'verify') => {
    updateStatus.mutate({ id, action });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/tasks">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{task.title}</h1>
            <span className={`rounded-full px-3 py-1 text-sm font-medium ${status.color}`}>
              {status.label}
            </span>
          </div>
          <p className="text-muted-foreground">
            {typeLabels[task.type] || task.type}
            {task.property && ` - ${task.property.name}`}
          </p>
        </div>
        <div className="flex gap-2">
          {canStart && (
            <Button onClick={() => handleAction('start')} disabled={updateStatus.isPending}>
              <Play className="mr-2 h-4 w-4" />
              Iniciar
            </Button>
          )}
          {canComplete && (
            <Button onClick={() => handleAction('complete')} disabled={updateStatus.isPending} className="bg-green-600 hover:bg-green-700">
              <CircleCheck className="mr-2 h-4 w-4" />
              Concluir
            </Button>
          )}
          {canVerify && (
            <Button onClick={() => handleAction('verify')} disabled={updateStatus.isPending} variant="outline">
              <ShieldCheck className="mr-2 h-4 w-4" />
              Verificar
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {task.description && (
            <Card>
              <CardHeader>
                <CardTitle>Descricao</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{task.description}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  Checklist
                </span>
                {checklistItems.length > 0 && (
                  <span className="text-sm font-normal text-muted-foreground">
                    {completedItems}/{checklistItems.length} concluidos
                  </span>
                )}
              </CardTitle>
              {checklistItems.length > 0 && (
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${checklistItems.length > 0 ? (completedItems / checklistItems.length) * 100 : 0}%` }}
                  />
                </div>
              )}
            </CardHeader>
            <CardContent>
              {checklistItems.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  Nenhum checklist vinculado a esta tarefa
                </p>
              ) : (
                <div className="space-y-2">
                  {checklistItems
                    .sort((a, b) => a.sortOrder - b.sortOrder)
                    .map((item, idx) => (
                      <div
                        key={item.id}
                        className={`flex items-center gap-3 rounded-lg border p-3 ${
                          item.status === 'COMPLETED' ? 'bg-green-50/50 border-green-200' : ''
                        }`}
                      >
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                          item.status === 'COMPLETED'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {item.status === 'COMPLETED' ? '\u2713' : idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm ${item.status === 'COMPLETED' ? 'line-through text-muted-foreground' : 'font-medium'}`}>
                            {item.title}
                          </p>
                          {item.description && (
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {item.requiresPhoto && (
                            <span title="Requer foto"><Camera className="h-4 w-4 text-muted-foreground" /></span>
                          )}
                          {item.completedAt && (
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(item.completedAt), 'HH:mm', { locale: ptBR })}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Fotos ({photos.length})
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadPhoto.isPending}
                >
                  <Upload className="mr-1 h-4 w-4" />
                  {uploadPhoto.isPending ? 'Enviando...' : 'Enviar Foto'}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    uploadPhoto.mutate({ file, taskId: id, caption: caption || undefined });
                    setCaption('');
                    e.target.value = '';
                  }
                }}
              />

              {photos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <ImageIcon className="mb-2 h-8 w-8" />
                  <p className="text-sm">Nenhuma foto enviada</p>
                  <p className="text-xs">Clique em "Enviar Foto" para adicionar</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="group relative cursor-pointer overflow-hidden rounded-lg border"
                        onClick={() => setSelectedPhoto(photo)}
                      >
                        <div className="aspect-square bg-muted flex items-center justify-center">
                          <img
                            src={`${process.env.NEXT_PUBLIC_API_URL}${photo.url}`}
                            alt={photo.caption || 'Foto da tarefa'}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                              (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="flex items-center justify-center h-full"><svg class="h-8 w-8 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg></div>';
                            }}
                          />
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1.5 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-xs truncate">{photo.caption || 'Sem legenda'}</p>
                        </div>
                        {photo.isVerified !== undefined && photo.isVerified !== null && (
                          <div className={`absolute top-1 right-1 rounded-full p-1 ${
                            photo.isVerified ? 'bg-green-500' : 'bg-red-500'
                          }`}>
                            {photo.isVerified ? (
                              <CheckCheck className="h-3 w-3 text-white" />
                            ) : (
                              <X className="h-3 w-3 text-white" />
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {selectedPhoto && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setSelectedPhoto(null)}>
                      <div className="relative max-h-[90vh] max-w-[90vw] rounded-lg bg-card p-4" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute -right-2 -top-2 rounded-full bg-card shadow"
                          onClick={() => setSelectedPhoto(null)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                        <img
                          src={`${process.env.NEXT_PUBLIC_API_URL}${selectedPhoto.url}`}
                          alt={selectedPhoto.caption || 'Foto'}
                          className="max-h-[60vh] rounded object-contain"
                        />
                        <div className="mt-3 space-y-2">
                          {selectedPhoto.caption && (
                            <p className="text-sm">{selectedPhoto.caption}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            Enviada por {selectedPhoto.uploadedBy?.firstName} {selectedPhoto.uploadedBy?.lastName}
                            {' - '}{format(new Date(selectedPhoto.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => {
                                verifyPhoto.mutate({ id: selectedPhoto.id, isVerified: true });
                                setSelectedPhoto(null);
                              }}
                              disabled={selectedPhoto.isVerified === true}
                            >
                              <CheckCheck className="mr-1 h-3 w-3" />
                              Aprovar
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                verifyPhoto.mutate({ id: selectedPhoto.id, isVerified: false, verificationNote: 'Rejeitada' });
                                setSelectedPhoto(null);
                              }}
                              disabled={selectedPhoto.isVerified === false}
                            >
                              <X className="mr-1 h-3 w-3" />
                              Rejeitar
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Detalhes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.color}`}>
                  {status.label}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Prioridade</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${priority.color}`}>
                  {priority.label}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tipo</span>
                <span className="text-sm">{typeLabels[task.type] || task.type}</span>
              </div>
              <Separator />
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">
                    {format(new Date(task.scheduledDate), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                  </p>
                  {task.scheduledTime && (
                    <p className="text-xs text-muted-foreground">as {task.scheduledTime}</p>
                  )}
                </div>
              </div>
              {task.estimatedMinutes && (
                <>
                  <Separator />
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{task.estimatedMinutes} minutos estimados</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {task.property && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Propriedade
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Link href={`/properties/${task.property.id}`} className="hover:underline">
                  <p className="font-medium text-primary">{task.property.name}</p>
                </Link>
              </CardContent>
            </Card>
          )}

          {task.assignments && task.assignments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Atribuicoes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {task.assignments.map((a, idx) => (
                    <div key={idx} className="flex items-center gap-2 rounded-lg border p-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                        {a.user.firstName[0]}{a.user.lastName[0]}
                      </div>
                      <span className="text-sm">{a.user.firstName} {a.user.lastName}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Historico</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {task.startedAt && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Iniciada</span>
                  <span>{format(new Date(task.startedAt), "dd/MM HH:mm", { locale: ptBR })}</span>
                </div>
              )}
              {task.completedAt && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Concluida</span>
                  <span>{format(new Date(task.completedAt), "dd/MM HH:mm", { locale: ptBR })}</span>
                </div>
              )}
              {task.verifiedAt && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Verificada</span>
                  <span>{format(new Date(task.verifiedAt), "dd/MM HH:mm", { locale: ptBR })}</span>
                </div>
              )}
              {!task.startedAt && !task.completedAt && !task.verifiedAt && (
                <p className="text-sm text-muted-foreground">Nenhuma acao registrada</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
