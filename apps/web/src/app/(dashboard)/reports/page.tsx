'use client';

import { useState } from 'react';
import { BarChart3, FileText, Download, Plus, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useReports, useGenerateReport, type Report } from '@/hooks/use-reports';
import { useDashboardStats, useOccupancy } from '@/hooks/use-dashboard';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function ReportsPage() {
  const { data: stats } = useDashboardStats();
  const { data: occupancy } = useOccupancy();
  const { data: reportsData, isLoading } = useReports();
  const generateReport = useGenerateReport();
  const [showGenerate, setShowGenerate] = useState(false);
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [reportType, setReportType] = useState('monthly');

  const reports: Report[] = reportsData?.data?.data || reportsData?.data || [];

  const taskDistribution = stats ? [
    { name: 'Pendentes', value: stats.pendingTasks || 0 },
    { name: 'Concluidas Hoje', value: stats.completedToday || 0 },
  ].filter((d) => d.value > 0) : [];

  const handleGenerate = () => {
    if (!periodStart || !periodEnd) return;
    generateReport.mutate(
      { type: reportType, periodStart, periodEnd },
      { onSuccess: () => setShowGenerate(false) },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Relatorios</h1>
          <p className="text-muted-foreground">Analise o desempenho das suas operacoes</p>
        </div>
        <Button onClick={() => setShowGenerate(!showGenerate)}>
          <Plus className="mr-2 h-4 w-4" />
          Gerar Relatorio
        </Button>
      </div>

      {showGenerate && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>Gerar Novo Relatorio</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                >
                  <option value="monthly">Mensal</option>
                  <option value="weekly">Semanal</option>
                  <option value="custom">Personalizado</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Inicio</Label>
                <Input type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Fim</Label>
                <Input type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleGenerate} disabled={generateReport.isPending || !periodStart || !periodEnd}>
                {generateReport.isPending ? 'Gerando...' : 'Gerar'}
              </Button>
              <Button variant="outline" onClick={() => setShowGenerate(false)}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Taxa de Ocupacao por Propriedade</CardTitle>
          </CardHeader>
          <CardContent>
            {!occupancy || occupancy.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <BarChart3 className="mb-2 h-8 w-8" />
                <p className="text-sm">Sem dados de ocupacao</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={occupancy}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="propertyName"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(v) => v.length > 12 ? v.slice(0, 12) + '...' : v}
                  />
                  <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} unit="%" />
                  <Tooltip formatter={(value: number) => [`${value}%`, 'Ocupacao']} />
                  <Bar dataKey="occupancyRate" fill="hsl(221.2, 83.2%, 53.3%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribuicao de Tarefas</CardTitle>
          </CardHeader>
          <CardContent>
            {taskDistribution.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <BarChart3 className="mb-2 h-8 w-8" />
                <p className="text-sm">Sem dados de tarefas</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={taskDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {taskDistribution.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Relatorios Gerados
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <FileText className="mb-4 h-12 w-12" />
              <p className="text-sm">Nenhum relatorio gerado</p>
              <p className="text-xs">Clique em "Gerar Relatorio" para criar o primeiro</p>
            </div>
          ) : (
            <div className="divide-y">
              {reports.map((report) => (
                <div key={report.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{report.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {report.generator && `${report.generator.firstName} ${report.generator.lastName} - `}
                      {format(new Date(report.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {report.data && (
                      <div className="text-right text-sm">
                        {report.data.completionRate !== undefined && (
                          <p className="font-medium">{report.data.completionRate}% conclusao</p>
                        )}
                        {report.data.totalReservations !== undefined && (
                          <p className="text-muted-foreground">{report.data.totalReservations} reservas</p>
                        )}
                      </div>
                    )}
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{report.type}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
