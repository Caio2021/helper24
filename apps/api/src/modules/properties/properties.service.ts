import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';

@Injectable()
export class PropertiesService {
  constructor(private prisma: PrismaService) {}

  async findAll(page = 1, limit = 20, managerId?: string) {
    const where: any = { isActive: true };
    if (managerId) where.managerId = managerId;

    const [properties, total] = await Promise.all([
      this.prisma.property.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          photos: { take: 1, orderBy: { sortOrder: 'asc' } },
          _count: { select: { reservations: true, tasks: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.property.count({ where }),
    ]);

    return {
      data: properties,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const property = await this.prisma.property.findUnique({
      where: { id },
      include: {
        photos: { orderBy: { sortOrder: 'asc' } },
        amenities: true,
        manager: { select: { id: true, firstName: true, lastName: true, email: true } },
        owner: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { reservations: true, tasks: true } },
      },
    });
    if (!property) throw new NotFoundException('Property not found');
    return property;
  }

  async create(dto: CreatePropertyDto, managerId: string) {
    return this.prisma.property.create({
      data: {
        name: dto.name,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        zipCode: dto.zipCode,
        description: dto.description,
        bedroomCount: dto.bedroomCount ?? 1,
        bathroomCount: dto.bathroomCount ?? 1,
        maxGuests: dto.maxGuests ?? 2,
        propertyType: dto.propertyType ?? 'apartment',
        icalUrl: dto.icalUrl,
        airbnbListingId: dto.airbnbListingId,
        managerId,
        ownerId: dto.ownerId,
      },
    });
  }

  async update(id: string, dto: UpdatePropertyDto) {
    await this.findOne(id);
    return this.prisma.property.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.property.update({ where: { id }, data: { isActive: false } });
  }
}
