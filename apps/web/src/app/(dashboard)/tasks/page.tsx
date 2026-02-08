'use client';

import { useState, useMemo } from 'react';
import { ClipboardList, Plus, List, Kanban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { useTasks, useUpdateTaskStatus, type Task } from '@/hooks/use-tasks';
import Link from 'next/link';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const columns = [
  { id: 'PENDING', label: 'Pendente', color: 'border-t-gray-400' },
  { id: 'ASSIGNED', label: 'Atribuida', color: 'border-t-blue-400' },
  { id: 'IN_PROGRESS', label: 'Em Andamento', color: 'border-t-yellow-400' },
  { id: 'COMPLETED', label: 'Concluida', color: 'border-t-green-400' },
];

const priorityColors: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-700',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  URGENT: 'bg-red-100 text-red-700',
};

const typeLabels: Record<string, string> = {
  CLEANING: 'Limpeza',
  DEEP_CLEANING: 'Limp. Profunda',
  MAINTENANCE: 'Manutencao',
  INSPECTION: 'Inspecao',
  LAUNDRY: 'Lavanderia',
  RESTOCKING: 'Reposicao',
  OTHER: 'Outro',
};

export default function TasksPage() {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const { data, isLoading } = useTasks(1, 100);
  const updateStatus = useUpdateTaskStatus();

  const tasks: Task[] = data?.data?.data || data?.data || [];

  const tasksByStatus = useMemo(() => {
    const grouped: Record<string, Task[]> = {};
    columns.forEach((col) => (grouped[col.id] = []));
    tasks.forEach((task) => {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      }
    });
    return grouped;
  }, [tasks]);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    const actionMap: Record<string, 'start' | 'complete' | 'verify' | undefined> = {
      IN_PROGRESS: 'start',
      COMPLETED: 'complete',
      VERIFIED: 'verify',
    };

    const action = actionMap[newStatus];
    if (action) {
      updateStatus.mutate({ id: taskId, action });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tarefas</h1>
          <p className="text-muted-foreground">Gerencie e acompanhe todas as tarefas</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'kanban' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('kanban')}
          >
            <Kanban className="mr-2 h-4 w-4" />
            Kanban
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="mr-2 h-4 w-4" />
            Lista
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : viewMode === 'kanban' ? (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {columns.map((col) => (
              <div key={col.id} className="flex flex-col">
                <div className={`mb-3 flex items-center justify-between rounded-lg border-t-4 ${col.color} bg-card p-3`}>
                  <h3 className="text-sm font-semibold">{col.label}</h3>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                    {tasksByStatus[col.id]?.length || 0}
                  </span>
                </div>
                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[200px] space-y-2 rounded-lg p-1 transition-colors ${
                        snapshot.isDraggingOver ? 'bg-accent/50' : ''
                      }`}
                    >
                      {tasksByStatus[col.id]?.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                            >
                              <Link href={`/tasks/${task.id}`}>
                                <Card className={`cursor-pointer transition-shadow hover:shadow-md ${
                                  snapshot.isDragging ? 'shadow-lg rotate-2' : ''
                                }`}>
                                  <CardContent className="p-3">
                                    <p className="text-sm font-medium truncate">{task.title}</p>
                                    <p className="mt-1 text-xs text-muted-foreground truncate">
                                      {task.property?.name}
                                    </p>
                                    <div className="mt-2 flex items-center justify-between">
                                      <span className={`rounded-full px-2 py-0.5 text-xs ${priorityColors[task.priority] || 'bg-gray-100'}`}>
                                        {task.priority}
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                        {format(new Date(task.scheduledDate), 'dd/MM', { locale: ptBR })}
                                      </span>
                                    </div>
                                    <div className="mt-2 flex items-center gap-1">
                                      <span className="rounded bg-muted px-1.5 py-0.5 text-xs">
                                        {typeLabels[task.type] || task.type}
                                      </span>
                                      {task.assignments && task.assignments.length > 0 && (
                                        <span className="text-xs text-muted-foreground">
                                          {task.assignments[0].user.firstName}
                                        </span>
                                      )}
                                    </div>
                                  </CardContent>
                                </Card>
                              </Link>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {(!tasksByStatus[col.id] || tasksByStatus[col.id].length === 0) && (
                        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                          <ClipboardList className="mb-1 h-5 w-5" />
                          <p className="text-xs">Sem tarefas</p>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      ) : (
        <Card>
          <CardContent className="p-0">
            {tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <ClipboardList className="mb-4 h-12 w-12" />
                <p>Nenhuma tarefa encontrada</p>
              </div>
            ) : (
              <div className="divide-y">
                {tasks.map((task) => (
                  <Link key={task.id} href={`/tasks/${task.id}`}>
                    <div className="flex items-center justify-between p-4 hover:bg-accent transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{task.title}</p>
                        <p className="text-sm text-muted-foreground">{task.property?.name}</p>
                      </div>
                      <div className="flex items-center gap-3 ml-4">
                        <span className="rounded bg-muted px-2 py-0.5 text-xs">
                          {typeLabels[task.type] || task.type}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-xs ${priorityColors[task.priority]}`}>
                          {task.priority}
                        </span>
                        <span className="text-sm text-muted-foreground whitespace-nowrap">
                          {format(new Date(task.scheduledDate), 'dd/MM/yyyy', { locale: ptBR })}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
