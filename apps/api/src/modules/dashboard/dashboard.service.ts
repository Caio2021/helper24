import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(managerId?: string) {
    const propertyWhere: any = { isActive: true };
    if (managerId) propertyWhere.managerId = managerId;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalProperties, activeReservations, pendingTasks, completedToday] = await Promise.all([
      this.prisma.property.count({ where: propertyWhere }),
      this.prisma.reservation.count({
        where: {
          property: propertyWhere,
          checkIn: { lte: new Date() },
          checkOut: { gte: new Date() },
          status: 'CONFIRMED',
        },
      }),
      this.prisma.task.count({
        where: { property: propertyWhere, status: { in: ['PENDING', 'ASSIGNED'] } },
      }),
      this.prisma.task.count({
        where: {
          property: propertyWhere,
          status: { in: ['COMPLETED', 'VERIFIED'] },
          completedAt: { gte: today, lt: tomorrow },
        },
      }),
    ]);

    return { totalProperties, activeReservations, pendingTasks, completedToday };
  }

  async getUpcomingTasks(managerId?: string, limit = 10) {
    const where: any = { status: { in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS'] }, scheduledDate: { gte: new Date() } };
    if (managerId) where.property = { managerId };

    return this.prisma.task.findMany({
      where,
      take: limit,
      include: {
        property: { select: { id: true, name: true } },
        assignments: { include: { user: { select: { firstName: true, lastName: true } } }, where: { isActive: true } },
      },
      orderBy: { scheduledDate: 'asc' },
    });
  }

  async getRecentActivity(managerId?: string, limit = 20) {
    const where: any = {};
    if (managerId) where.property = { managerId };

    return this.prisma.task.findMany({
      where: { ...where, updatedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      take: limit,
      include: { property: { select: { name: true } } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getOccupancy(managerId?: string) {
    const propertyWhere: any = { isActive: true };
    if (managerId) propertyWhere.managerId = managerId;

    const properties = await this.prisma.property.findMany({
      where: propertyWhere,
      select: {
        id: true, name: true,
        reservations: {
          where: {
            checkIn: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
            checkOut: { lte: new Date() },
            status: { not: 'CANCELLED' },
          },
          select: { checkIn: true, checkOut: true },
        },
      },
    });

    return properties.map((p) => {
      const totalDays = 30;
      let bookedDays = 0;
      for (const r of p.reservations) {
        const days = Math.ceil((r.checkOut.getTime() - r.checkIn.getTime()) / (1000 * 60 * 60 * 24));
        bookedDays += days;
      }
      return {
        propertyId: p.id,
        propertyName: p.name,
        occupancyRate: Math.min(100, Math.round((bookedDays / totalDays) * 100)),
      };
    });
  }
}
