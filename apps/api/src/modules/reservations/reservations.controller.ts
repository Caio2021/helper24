import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReservationsService } from './reservations.service';
import { IcalSyncService } from './ical-sync.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@helper24/shared-types';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PrismaService } from '../../prisma/prisma.service';

@ApiTags('Reservations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reservations')
export class ReservationsController {
  constructor(
    private reservationsService: ReservationsService,
    private icalSyncService: IcalSyncService,
    private prisma: PrismaService,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'List reservations' })
  findAll(@Query() pagination: PaginationDto, @Query('propertyId') propertyId?: string, @Query('status') status?: string) {
    return this.reservationsService.findAll(pagination.page, pagination.limit, propertyId, status);
  }

  @Get('calendar')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Get calendar data' })
  getCalendar(@Query('startDate') startDate: string, @Query('endDate') endDate: string, @Query('propertyId') propertyId?: string) {
    return this.reservationsService.getCalendar(startDate, endDate, propertyId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Get reservation detail' })
  findOne(@Param('id') id: string) {
    return this.reservationsService.findOne(id);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Create manual reservation' })
  create(@Body() dto: CreateReservationDto) {
    return this.reservationsService.create(dto);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Update reservation' })
  update(@Param('id') id: string, @Body() dto: Partial<CreateReservationDto>) {
    return this.reservationsService.update(id, dto);
  }

  @Post('sync/:propertyId')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Trigger iCal sync for a property' })
  async syncProperty(@Param('propertyId') propertyId: string) {
    const property = await this.prisma.property.findUnique({
      where: { id: propertyId },
      select: { icalUrl: true },
    });
    if (!property?.icalUrl) {
      return { message: 'No iCal URL configured for this property' };
    }
    await this.icalSyncService.syncProperty(propertyId, property.icalUrl);
    return { message: 'Sync triggered successfully' };
  }
}
