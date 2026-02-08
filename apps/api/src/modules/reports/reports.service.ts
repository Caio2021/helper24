import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async findAll(page = 1, limit = 20) {
    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        skip: (page - 1) * limit,
        take: limit,
        include: { generator: { select: { firstName: true, lastName: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.report.count(),
    ]);
    return { data: reports, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: { generator: { select: { firstName: true, lastName: true } } },
    });
    if (!report) throw new NotFoundException('Report not found');
    return report;
  }

  async generate(type: string, generatedBy: string, periodStart?: string, periodEnd?: string) {
    const data: any = {};
    const start = periodStart ? new Date(periodStart) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = periodEnd ? new Date(periodEnd) : new Date();

    if (type === 'monthly') {
      const [totalTasks, completedTasks, totalReservations] = await Promise.all([
        this.prisma.task.count({ where: { createdAt: { gte: start, lte: end } } }),
        this.prisma.task.count({ where: { status: { in: ['COMPLETED', 'VERIFIED'] }, completedAt: { gte: start, lte: end } } }),
        this.prisma.reservation.count({ where: { checkIn: { gte: start, lte: end } } }),
      ]);
      data.totalTasks = totalTasks;
      data.completedTasks = completedTasks;
      data.completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      data.totalReservations = totalReservations;
    }

    return this.prisma.report.create({
      data: {
        title: `Relatorio ${type} - ${start.toLocaleDateString('pt-BR')} a ${end.toLocaleDateString('pt-BR')}`,
        type,
        generatedBy,
        data,
        periodStart: start,
        periodEnd: end,
      },
    });
  }
}
