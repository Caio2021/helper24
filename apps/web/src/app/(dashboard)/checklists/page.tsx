'use client';

import { useState } from 'react';
import { CheckSquare, Plus, Trash2, GripVertical, Camera, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  useChecklistTemplates,
  useCreateChecklist,
  useAddChecklistItem,
  useDeleteChecklist,
  useChecklistTemplate,
  type ChecklistTemplate,
} from '@/hooks/use-checklists';

const typeLabels: Record<string, string> = {
  CLEANING: 'Limpeza',
  DEEP_CLEANING: 'Limp. Profunda',
  MAINTENANCE: 'Manutencao',
  INSPECTION: 'Inspecao',
  LAUNDRY: 'Lavanderia',
  RESTOCKING: 'Reposicao',
  OTHER: 'Outro',
};

export default function ChecklistsPage() {
  const { data: templates, isLoading } = useChecklistTemplates();
  const createChecklist = useCreateChecklist();
  const deleteChecklist = useDeleteChecklist();
  const [showCreate, setShowCreate] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('CLEANING');
  const [newDescription, setNewDescription] = useState('');

  const handleCreate = () => {
    if (!newName.trim()) return;
    createChecklist.mutate(
      { name: newName, taskType: newType, description: newDescription || undefined },
      {
        onSuccess: () => {
          setNewName('');
          setNewDescription('');
          setShowCreate(false);
        },
      },
    );
  };

  const handleDelete = (id: string) => {
    if (confirm('Excluir este template?')) {
      deleteChecklist.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Checklists</h1>
          <p className="text-muted-foreground">Gerencie templates de checklists para suas tarefas</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Template
        </Button>
      </div>

      {showCreate && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>Criar Template</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Nome do Template</Label>
                <Input
                  placeholder="Ex: Checklist de Limpeza Padrao"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo de Tarefa</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                >
                  {Object.entries(typeLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Descricao (opcional)</Label>
              <Input
                placeholder="Descricao do template"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCreate} disabled={createChecklist.isPending || !newName.trim()}>
                {createChecklist.isPending ? 'Criando...' : 'Criar Template'}
              </Button>
              <Button variant="outline" onClick={() => setShowCreate(false)}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : !templates || templates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <CheckSquare className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-semibold">Nenhum template criado</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Crie templates de checklist para padronizar suas operacoes
            </p>
            <Button onClick={() => setShowCreate(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Criar Template
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              isExpanded={expandedId === template.id}
              onToggle={() => setExpandedId(expandedId === template.id ? null : template.id)}
              onDelete={() => handleDelete(template.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TemplateCard({
  template,
  isExpanded,
  onToggle,
  onDelete,
}: {
  template: ChecklistTemplate;
  isExpanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const { data: detail } = useChecklistTemplate(isExpanded ? template.id : '');
  const addItem = useAddChecklistItem();
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemRequiresPhoto, setNewItemRequiresPhoto] = useState(false);

  const handleAddItem = () => {
    if (!newItemTitle.trim()) return;
    addItem.mutate(
      {
        templateId: template.id,
        title: newItemTitle,
        requiresPhoto: newItemRequiresPhoto,
        sortOrder: (detail?.items?.length || 0) + 1,
      },
      {
        onSuccess: () => {
          setNewItemTitle('');
          setNewItemRequiresPhoto(false);
        },
      },
    );
  };

  return (
    <Card>
      <div
        className="flex cursor-pointer items-center justify-between p-4 hover:bg-accent/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          <CheckSquare className="h-5 w-5 text-primary" />
          <div>
            <p className="font-medium">{template.name}</p>
            <p className="text-sm text-muted-foreground">
              {typeLabels[template.taskType] || template.taskType}
              {template._count?.items !== undefined && ` - ${template._count.items} itens`}
              {template.isDefault && ' (Padrao)'}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="text-destructive hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {isExpanded && (
        <CardContent className="border-t pt-4">
          {template.description && (
            <p className="mb-4 text-sm text-muted-foreground">{template.description}</p>
          )}

          <div className="space-y-2">
            {detail?.items && detail.items.length > 0 ? (
              detail.items
                .sort((a, b) => a.sortOrder - b.sortOrder)
                .map((item, idx) => (
                  <div key={item.id} className="flex items-center gap-3 rounded-lg border p-3">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
                      {idx + 1}
                    </span>
                    <span className="flex-1 text-sm">{item.title}</span>
                    {item.requiresPhoto && (
                      <span title="Requer foto"><Camera className="h-4 w-4 text-muted-foreground" /></span>
                    )}
                  </div>
                ))
            ) : (
              <p className="py-4 text-center text-sm text-muted-foreground">
                Nenhum item neste template
              </p>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            <Input
              placeholder="Novo item..."
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
              className="flex-1"
            />
            <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={newItemRequiresPhoto}
                onChange={(e) => setNewItemRequiresPhoto(e.target.checked)}
                className="rounded"
              />
              <Camera className="h-4 w-4" />
            </label>
            <Button size="sm" onClick={handleAddItem} disabled={addItem.isPending || !newItemTitle.trim()}>
              <Plus className="mr-1 h-3 w-3" />
              Adicionar
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
