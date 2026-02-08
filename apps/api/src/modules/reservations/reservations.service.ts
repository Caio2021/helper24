import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReservationDto } from './dto/create-reservation.dto';

@Injectable()
export class ReservationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(page = 1, limit = 20, propertyId?: string, status?: string) {
    const where: any = {};
    if (propertyId) where.propertyId = propertyId;
    if (status) where.status = status;

    const [reservations, total] = await Promise.all([
      this.prisma.reservation.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          property: { select: { id: true, name: true, address: true, city: true } },
        },
        orderBy: { checkIn: 'asc' },
      }),
      this.prisma.reservation.count({ where }),
    ]);

    return {
      data: reservations,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { id },
      include: {
        property: { select: { id: true, name: true, address: true, city: true } },
        tasks: true,
      },
    });
    if (!reservation) throw new NotFoundException('Reservation not found');
    return reservation;
  }

  async getCalendar(startDate: string, endDate: string, propertyId?: string) {
    const where: any = {
      checkIn: { lte: new Date(endDate) },
      checkOut: { gte: new Date(startDate) },
    };
    if (propertyId) where.propertyId = propertyId;

    return this.prisma.reservation.findMany({
      where,
      include: {
        property: { select: { id: true, name: true } },
      },
      orderBy: { checkIn: 'asc' },
    });
  }

  async create(dto: CreateReservationDto) {
    return this.prisma.reservation.create({
      data: {
        propertyId: dto.propertyId,
        checkIn: new Date(dto.checkIn),
        checkOut: new Date(dto.checkOut),
        guestName: dto.guestName,
        guestEmail: dto.guestEmail,
        guestPhone: dto.guestPhone,
        guestCount: dto.guestCount,
        notes: dto.notes,
        totalAmount: dto.totalAmount,
        source: 'manual',
      },
    });
  }

  async update(id: string, data: Partial<CreateReservationDto>) {
    await this.findOne(id);
    const updateData: any = { ...data };
    if (data.checkIn) updateData.checkIn = new Date(data.checkIn);
    if (data.checkOut) updateData.checkOut = new Date(data.checkOut);
    return this.prisma.reservation.update({ where: { id }, data: updateData });
  }
}
